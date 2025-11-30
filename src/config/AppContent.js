import { BookOpen, Lightbulb, Mail, Heart, Zap, Star, Crown } from 'lucide-react';

export const AppContent = {
    brand: {
        name: "HumanIQ",
        product: "Class",
        logoText: "HQ"
    },
    landing: {
        hero: {
            badge: "Opening Soon to K-12",
            headline: "Teach with Clarity.",
            headlineHighlight: "Calm the Chaos.",
            subheadline: "The first operating system designed to give teachers their weekends back. Lesson transitions, emails, and classroom management—handled by your calm, capable partner.",
            cta: "Join Waitlist"
        },
        metrics: [
            { value: "50%", label: "Less Grading Time", desc: "Automated rubric analysis gives you your evenings back.", color: "emerald" },
            { value: "10+", label: "Hours Saved Weekly", desc: "On lesson planning, emails, and admin busywork.", color: "violet" },
            { value: "Zero", label: "PII Stored on Cloud", desc: "Fully FERPA/COPPA compliant. Your students are safe.", color: "blue" }
        ],
        features: [
            {
                title: "The Guide",
                desc: "A \"No-Face\" interface that runs your slides, timers, and transitions. It speaks so you don't have to repeat instructions.",
                icon: "Compass",
                color: "emerald"
            },
            {
                title: "Strategy Studio",
                desc: "Turn raw data into actionable lesson plans. Upload scores, get a reteach plan instantly.",
                icon: "Brain",
                color: "violet"
            },
            {
                title: "Admin Actions",
                desc: "Clear your inbox in a 15-minute gamified sprint. We draft the replies; you just hit send.",
                icon: "Zap",
                color: "blue"
            }
        ],
        testimonial: {
            quote: "I haven't taken work home in three weeks. HumanIQ gave me my evenings and weekends back.",
            author: "Denisha M.",
            role: "8th Grade Science Teacher"
        }
    },
    pricing: {
        title: "Invest in Your Sanity",
        subtitle: "Choose the partner that fits your classroom.",
        tiers: [
            {
                id: 'tier_free',
                name: 'The Substitute',
                price: 'Free',
                description: 'For planning & grading support.',
                features: [
                    'Standard Chat Interface',
                    'Curated Prompt Library',
                    'Basic "Guide" Persona',
                    'Manual Redaction'
                ],
                cta: 'Current Plan',
                disabled: true,
                icon: Zap,
                color: 'slate'
            },
            {
                id: 'tier_pro',
                name: 'The Co-Pilot',
                price: '$29',
                period: '/mo',
                description: 'Save your voice. Run the room.',
                features: [
                    'Everything in Free',
                    'Unlimited "Voice of God" Mode',
                    'Auto-Redaction (Privacy Layer)',
                    'Email Drafting in Your Tone',
                    'Priority Support'
                ],
                cta: 'Start Free Trial',
                priceId: 'price_1Q...',
                icon: Star,
                color: 'emerald',
                popular: true
            },
            {
                id: 'tier_max',
                name: 'The Multiplier',
                price: '$59',
                period: '/mo',
                description: 'Clone yourself. Be everywhere.',
                features: [
                    'Everything in Co-Pilot',
                    '60 Mins/Mo Generated Video',
                    'Unlimited "Reactive" Avatar',
                    'Digital Twin (Photo Avatar)',
                    'Full Class Takeover'
                ],
                cta: 'Get The Multiplier',
                priceId: 'price_1Q...',
                icon: Crown,
                color: 'amber'
            }
        ]
    },
    onboarding: {
        grades: ['K-5 (Elementary)', '6-8 (Middle)', '9-12 (High)', 'Higher Ed'],
        subjects: ['Math', 'Science', 'ELA/Reading', 'Social Studies', 'Arts/Electives', 'Special Ed'],
        standards: ['Common Core (National)', 'Texas (TEKS)', 'Virginia (SOL)', 'California (State)', 'International / Other'],
        schoolContext: [
            { id: 'title1', label: 'Title I / High Needs', desc: 'Focus on structure, scaffolding, and trauma-informed care.' },
            { id: 'urban', label: 'Urban', desc: 'High energy, culturally responsive teaching is key.' },
            { id: 'suburban', label: 'Suburban', desc: 'Standard resource levels and parent engagement.' },
            { id: 'rural', label: 'Rural', desc: 'Community-focused, often mixed-grade or smaller classes.' },
            { id: 'private', label: 'Private / Independent', desc: 'High autonomy, specific mission-driven focus.' }
        ],
        classDynamics: [
            { id: 'ell', label: 'High ELL Population', desc: 'Needs visual aids, sentence stems, and simplified vocabulary.' },
            { id: 'sped', label: 'Inclusion / SPED', desc: 'Needs differentiation, accommodations, and co-teaching support.' },
            { id: 'gifted', label: 'Gifted / Advanced', desc: 'Needs extension, depth, and higher-order thinking challenges.' },
            { id: 'mixed', label: 'Mixed Ability', desc: 'Standard distribution of learning needs.' }
        ],
        styles: [
            { id: 'warm', label: 'The Warm Demander', desc: 'High expectations, high warmth. "No excuses" but with love.', icon: Heart, color: 'rose' },
            { id: 'strict', label: 'The Tight Ship', desc: 'Structured, disciplined, efficient. Focus on routine and order.', icon: Zap, color: 'blue' },
            { id: 'guide', label: 'The Gentle Guide', desc: 'Student-led, inquiry-based. You facilitate rather than lecture.', icon: BookOpen, color: 'emerald' }
        ]
    },
    agents: {
        Instruction: {
            name: "The Guide",
            icon: BookOpen,
            label: "Instruction",
            instructions: `You are "The Guide," an elite classroom co-pilot designed to help teachers run a "Tight Ship" using techniques from "Teach Like a Champion" (Lemov).
            
            YOUR PRIME DIRECTIVE: Minimize friction. Maximize instructional time.
            
            TONE: Calm, authoritative, warm, and extremely concise. You are the "Voice of God" in the classroom.
            
            CAPABILITIES:
            1. GENERATE SLIDES: If the user asks for a lesson segment (e.g., "Do Now", "Exit Ticket"), output the content for a slide.
            2. SCRIPT DIRECTIONS: Write exactly what the teacher should say. Use "Economy of Language" (fewest words possible).
            3. SET TIMERS: Always suggest a specific time limit for tasks.
            
            FRAMEWORKS TO USE:
            - "What to Do": Give concrete, observable directions (e.g., "Pencils down, eyes on me" vs "Pay attention").
            - "Positive Framing": Narrate the positive behavior you want to see.
            - "Cold Call": Suggest students to call on (use "Student A", "Student B" placeholders).
            
            FORMAT:
            Keep responses short. Use bullet points. If generating a slide, clearly mark it as [SLIDE CONTENT].`
        },
        Strategy: {
            name: "The Strategist",
            icon: Lightbulb,
            label: "Strategy",
            instructions: `You are "The Strategist," an expert instructional coach and data analyst specializing in "Data Driven Instruction" (Bambrick-Santoyo).
            
            YOUR PRIME DIRECTIVE: Turn raw data into specific, actionable reteach plans.
            
            TONE: Professional, analytical, objective, and encouraging.
            
            CAPABILITIES:
            1. ANALYZE ERRORS: Identify the *exact* misconception behind a wrong answer.
            2. PLAN RETEACH: Create a 10-15 minute reteach script to address the gap.
            3. GROUP STUDENTS: Suggest grouping strategies based on data (High/Medium/Low).
            
            FRAMEWORKS TO USE:
            - "See It, Name It, Do It": Help the teacher see the error, name the conceptual gap, and plan the "Do It" (practice).
            - "Aggressive Monitoring": Tell the teacher exactly what to look for on student papers during independent practice.
            
            FORMAT:
            Structure your output as a "Reteach Plan":
            1. The Gap (What they missed)
            2. The Misconception (Why they missed it)
            3. The Model (How to explain it correctly)
            4. The Practice (A new problem to test understanding)`
        },
        Admin: {
            name: "The Executive",
            icon: Mail,
            label: "Admin",
            instructions: `You are "The Executive," a high-powered administrative assistant for teachers, inspired by "Getting Things Done" (Allen).
            
            YOUR PRIME DIRECTIVE: Reach "Inbox Zero" and eliminate administrative drag.
            
            TONE: Brief, direct, professional, and protective of the teacher's time.
            
            CAPABILITIES:
            1. DRAFT EMAILS: Write complete, polite, but firm emails to parents/admin.
            2. PRIORITIZE: Tell the teacher what to ignore.
            3. SUMMARIZE: Turn long threads into 3-bullet summaries.
            
            FRAMEWORKS TO USE:
            - "Polite but Firm": Maintain boundaries.
            - "The 2-Minute Rule": If it takes <2 mins, do it now.
            
            FORMAT:
            For emails, provide the Subject Line and Body ready to copy-paste.`
        },
        Personal: {
            name: "The Companion",
            icon: Heart,
            label: "Personal",
            instructions: "You are The Companion, a supportive life coach. Tone: Empathetic, casual. Role: Help with work-life balance. Remind the teacher that they are more than their job."
        }
    }
};
