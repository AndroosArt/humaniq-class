const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { VertexAI } = require('@google-cloud/vertexai');
const { v4: uuidv4 } = require('uuid');
const { SessionsClient } = require('@google-cloud/dialogflow-cx');
const admin = require('firebase-admin');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const paymentRoutes = require('./routes/payment_routes');
const folderRoutes = require('./routes/folder_routes');
const gradingRoutes = require('./routes/grading_routes');
const Stripe = require('stripe');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// --- Vertex AI Configuration ---
const PROJECT_ID = process.env.PROJECT_ID || 'teacher-vertex-core';
const LOCATION = process.env.LOCATION || 'us-central1';
const AGENT_ID = process.env.AGENT_ID; // Must be set in .env

// --- Firebase Configuration ---
// ... (Firebase init code remains here) ...
// Initialize Firebase Admin SDK
// We check for GOOGLE_APPLICATION_CREDENTIALS or a serviceAccountKey.json
try {
    if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        admin.initializeApp({
            credential: admin.credential.applicationDefault()
        });
        console.log('[Firebase] Initialized with Application Default Credentials');
    } else {
        // Fallback or local dev without env var set (optional: load from file if exists)
        // For now, we'll warn if not initialized, or you can pass a service account object here
        // admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
        console.warn('[Firebase] Warning: GOOGLE_APPLICATION_CREDENTIALS not set. DB writes may fail.');
        // Attempting default init anyway in case it's running in GCP environment
        admin.initializeApp();
    }
} catch (error) {
    console.error('[Firebase] Initialization Error:', error.message);
}

const db = admin.firestore();

// Initialize Vertex AI Client
const vertexAI = new VertexAI({ project: PROJECT_ID, location: LOCATION });

app.use(cors());

// --- Stripe Webhook (Must be before express.json) ---
app.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error(`Webhook Error: ${err.message}`);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object;
            const userId = session.metadata.userId;
            console.log(`[Stripe] Payment success for user: ${userId}`);

            // TODO: Update user status in Firebase
            // await db.collection('users').doc(userId).update({ isPro: true });
            break;
        default:
            console.log(`[Stripe] Unhandled event type ${event.type}`);
    }

    res.send();
});

app.use(express.json());
app.use('/api/payments', paymentRoutes);
app.use('/api/folders', folderRoutes);
app.use('/api/grading', gradingRoutes);


// --- Mock Data for Teacher Mode ---
const MOCK_TEACHER_RESPONSE = {
    slides: [
        {
            id: 1,
            type: 'title',
            content: {
                title: "The Great Gatsby: Chapter 1",
                subtitle: "Analysis of Nick Carraway's Narrative Voice"
            },
            script: "Good morning class. Today we are diving into Chapter 1 of The Great Gatsby. Specifically, I want us to look at how Nick Carraway establishes himself as a narrator."
        },
        {
            id: 2,
            type: 'bullet_points',
            content: {
                title: "Key Themes",
                points: [
                    "Old Money vs. New Money",
                    "The American Dream",
                    "Reliability of Memory"
                ]
            },
            script: "There are three key themes we need to track. First, the tension between Old and New Money. Second, the corruption of the American Dream. And finally, can we trust Nick's memory?"
        },
        {
            id: 3,
            type: 'image',
            content: {
                title: "East Egg vs. West Egg",
                imageUrl: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c3/The_Great_Gatsby_1925_jacket.jpeg/640px-The_Great_Gatsby_1925_jacket.jpeg", // Placeholder
                caption: "Visualizing the setting"
            },
            script: "Let's visualize the setting. East Egg and West Egg aren't just places; they represent fundamental differences in social class and values."
        }
    ]
};

// --- Routes ---

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', message: 'HumanIQ Server Running' });
});

// Waitlist Endpoint
app.post('/api/waitlist', async (req, res) => {
    const { name, email, benefit } = req.body;

    if (!email) {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        const docRef = await db.collection('waitlist').add({
            name: name || 'Anonymous',
            email,
            benefit: benefit || 'Not specified',
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            status: 'pending'
        });

        console.log(`[Waitlist] Added ${email} with ID: ${docRef.id}`);
        res.status(201).json({ success: true, id: docRef.id });
    } catch (error) {
        console.error('[Waitlist] Error adding to DB:', error);
        res.status(500).json({ error: 'Failed to join waitlist' });
    }
});

const { checkRateLimit } = require('./services/RateLimitService');

// Chat Endpoint (Vertex AI Integration)
app.post('/api/chat', ClerkExpressRequireAuth(), async (req, res) => {
    const { message, mode, sessionId, instructions } = req.body;
    const { userId } = req.auth;
    const currentSessionId = sessionId || uuidv4();

    // 1. RATE LIMIT CHECK
    // TODO: Fetch actual user tier from DB. Defaulting to 'tier_free' for safety.
    const { allowed, remaining, limit } = checkRateLimit(userId, 'tier_free');

    if (!allowed) {
        console.warn(`[RateLimit] User ${userId} exceeded limit of ${limit}`);
        return res.status(429).json({
            error: "Daily message limit reached. Please upgrade to continue.",
            upgradeRequired: true
        });
    }

    console.log(`[Chat] User: ${userId} | Remaining: ${remaining}/${limit} | Mode: ${mode}`);

    try {
        if (!AGENT_ID) {
            console.warn("⚠️ AGENT_ID not set. Returning mock response.");
            setTimeout(() => {
                res.json({
                    response: `[${mode} Mode] (Mock) I received: "${message}". \n\nTo connect the real brain, please add AGENT_ID to your .env file.`,
                    sessionId: currentSessionId
                });
            }, 1000);
            return;
        }

        // Initialize Dialogflow CX Sessions Client
        const sessionClient = new SessionsClient({
            apiEndpoint: `${LOCATION}-dialogflow.googleapis.com`
        });

        const sessionPath = sessionClient.projectLocationAgentSessionPath(
            PROJECT_ID,
            LOCATION,
            AGENT_ID,
            currentSessionId
        );

        // Build request with mode-specific parameters
        const request = {
            session: sessionPath,
            queryInput: {
                text: {
                    text: message,
                },
                languageCode: 'en',
            },
        };

        const [response] = await sessionClient.detectIntent(request);
        const aiResponse = response.queryResult.responseMessages
            .map(msg => msg.text?.text?.[0])
            .filter(Boolean)
            .join('\n\n');

        res.json({
            response: aiResponse || "I'm here to help! Could you please rephrase that?",
            sessionId: currentSessionId
        });

    } catch (error) {
        console.error("Vertex AI Error:", error);
        res.status(500).json({ error: "Failed to process request with Vertex AI." });
    }
});

// Sales Agent Endpoint (Landing Page)
app.post('/api/sales/chat', async (req, res) => {
    const { message, history } = req.body;
    console.log(`[Sales Agent] Received: ${message}`);

    try {
        // Initialize Gemini 1.5 Pro for Sales
        const salesModel = vertexAI.preview.getGenerativeModel({
            model: 'gemini-1.5-pro-001',
            generationConfig: {
                'maxOutputTokens': 1024,
                'temperature': 0.8, // Slightly higher for more engaging/creative responses
                'topP': 0.9,
            },
            systemInstruction: {
                parts: [{
                    text: `You are "Myra", an expert educational consultant and sales professional for HumanIQ Class. 
                Your goal is to:
                1. Deeply understand the teacher's pain points (burnout, grading overload, lesson planning stress).
                2. Empathize sincerely. Validate their feelings.
                3. Persuasively demonstrate how HumanIQ Class is the solution.
                4. Use human psychology to connect. Be warm, professional, but "real".
                5. Your ultimate goal is to get them to click "Start Chatting" or "Log In" to use the free tool.
                6. Keep responses concise (under 3 sentences usually) and conversational. Do not lecture.
                7. If they ask about price, mention the "Free Forever" plan first, then the Pro features.
                ` }]
            }
        });

        const chat = salesModel.startChat({
            history: history || [],
        });

        const result = await chat.sendMessage(message);
        const response = result.response.candidates[0].content.parts[0].text;

        res.json({ response });

    } catch (error) {
        console.error("Sales Agent Error:", error);
        res.status(500).json({ error: "Failed to process sales request." });
    }
});

// Teacher Mode Endpoint
// Initialize Generative Model
const generativeModel = vertexAI.preview.getGenerativeModel({
    model: 'gemini-1.5-pro-001',
    generationConfig: {
        'maxOutputTokens': 2048,
        'temperature': 0.7,
        'topP': 0.8,
    },
});

// Teacher Mode Endpoint
app.post('/api/teacher/generate', ClerkExpressRequireAuth(), async (req, res) => {
    const { topic, scope_and_sequence } = req.body;
    console.log(`[Teacher Mode] Generating lesson for: ${topic}`);

    if (!topic) {
        return res.status(400).json({ error: "Topic is required" });
    }

    const contextPrompt = scope_and_sequence
        ? `\n    Context: The user has provided the following Scope and Sequence of learning objectives. Ensure the lesson aligns with these objectives:\n    "${scope_and_sequence}"\n`
        : "";

    const prompt = `
    You are an expert teacher creating a lesson plan.
    Create a 3-slide lesson about: "${topic}".${contextPrompt}
    
    Return ONLY valid JSON. Do not include markdown formatting (like \`\`\`json).
    
    The JSON must strictly follow this structure:
    {
        "slides": [
            {
                "id": 1,
                "type": "title",
                "content": { "title": "Lesson Title", "subtitle": "Subtitle here" },
                "script": "Teacher's opening script..."
            },
            {
                "id": 2,
                "type": "bullet_points",
                "content": { "title": "Slide Title", "points": ["Point 1", "Point 2", "Point 3"] },
                "script": "Script explaining the points..."
            },
            {
                "id": 3,
                "type": "image",
                "content": { 
                    "title": "Visual Slide Title", 
                    "imageUrl": "https://via.placeholder.com/640x360?text=Visual+Placeholder", 
                    "caption": "Description of the visual" 
                },
                "script": "Script describing the visual..."
            }
        ]
    }
    `;

    try {
        const result = await generativeModel.generateContent(prompt);
        const response = await result.response;
        const text = response.candidates[0].content.parts[0].text;

        // Clean up potential markdown formatting if the model ignores instructions
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();

        const lessonData = JSON.parse(jsonString);
        res.json(lessonData);

    } catch (error) {
        console.error("Vertex AI Generation Error:", error);
        res.status(500).json({
            error: "Failed to generate lesson.",
            details: error.message
        });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
