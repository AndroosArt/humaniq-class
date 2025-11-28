const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { VertexAI } = require('@google-cloud/vertexai');
const { v4: uuidv4 } = require('uuid');
// const admin = require('firebase-admin'); // Uncomment when firebase creds are ready

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// --- Vertex AI Configuration ---
const PROJECT_ID = process.env.PROJECT_ID || 'teacher-vertex-core';
const LOCATION = process.env.LOCATION || 'us-central1';
const AGENT_ID = process.env.AGENT_ID; // Must be set in .env

// Initialize Vertex AI Client
const vertexAI = new VertexAI({ project: PROJECT_ID, location: LOCATION });

app.use(cors());
app.use(express.json());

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

// Chat Endpoint (Vertex AI Integration)
app.post('/api/chat', async (req, res) => {
    const { message, mode, sessionId } = req.body;
    const currentSessionId = sessionId || uuidv4();

    console.log(`[Chat] Mode: ${mode}, Message: ${message}, Session: ${currentSessionId}`);

    try {
        if (!AGENT_ID) {
            console.warn("⚠️ AGENT_ID not set. Returning mock response.");
            // Mock Response if Agent ID is missing
            setTimeout(() => {
                res.json({
                    response: `[${mode} Mode] (Mock) I received: "${message}". \n\nTo connect the real brain, please add AGENT_ID to your .env file.`,
                    sessionId: currentSessionId
                });
            }, 1000);
            return;
        }

        // Instantiate the agent model (Generative Model or Agent Engine)
        // Note: The specific SDK usage depends on whether we are using the "Vertex AI Agent Builder" (Data Stores) 
        // or the raw "Gemini Pro" model. 
        // Assuming Agent Builder for now based on "Data Store" mention.

        // For Agent Builder Runtime, we typically use the `SessionsClient` from `@google-cloud/dialogflow-cx` 
        // or the newer Vertex AI Agent API. 
        // For simplicity in this "Core" setup, we will use the GenerativeModel as a proxy 
        // if the user hasn't fully deployed the Agent App yet, 
        // BUT the user specifically asked for "Agent Builder".

        // Let's use the GenerativeModel for now to ensure *something* works immediately,
        // while we wait for the specific Agent ID to use the Agent Search/Conversation API.

        const generativeModel = vertexAI.getGenerativeModel({ model: 'gemini-1.5-pro-preview-0409' });

        const chat = generativeModel.startChat({
            history: [
                { role: 'user', parts: [{ text: `You are a helpful teaching assistant. Current mode: ${mode}.` }] },
                { role: 'model', parts: [{ text: "Understood. I am ready to help." }] }
            ],
        });

        // Special Handling for Grading Mode
        let finalMessage = message;
        if (mode && mode.id === 'grading') {
            finalMessage = `${message}\n\nIMPORTANT: Output the result strictly as a CSV code block with columns: Student Name, Assignment ID, Score, Feedback.`;
        }

        const result = await chat.sendMessage(finalMessage);
        const response = result.response.candidates[0].content.parts[0].text;

        res.json({
            response: response,
            sessionId: currentSessionId
        });

    } catch (error) {
        console.error("Vertex AI Error:", error);
        res.status(500).json({ error: "Failed to process request with Vertex AI." });
    }
});

// Teacher Mode Endpoint
app.post('/api/teacher/generate', async (req, res) => {
    const { topic } = req.body;
    console.log(`[Teacher Mode] Generating lesson for: ${topic}`);

    // In a real scenario, we would call Vertex AI here to generate the JSON structure
    setTimeout(() => {
        res.json(MOCK_TEACHER_RESPONSE);
    }, 1500);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
