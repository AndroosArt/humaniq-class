const express = require('express');
const router = express.Router();
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');
const { VertexAI } = require('@google-cloud/vertexai');

const PROJECT_ID = process.env.PROJECT_ID || 'teacher-vertex-core';
const LOCATION = process.env.LOCATION || 'us-central1';
const vertexAI = new VertexAI({ project: PROJECT_ID, location: LOCATION });

const model = vertexAI.preview.getGenerativeModel({
    model: 'gemini-1.5-pro-001',
    generationConfig: {
        'maxOutputTokens': 2048,
        'temperature': 0.4, // Lower temperature for consistent grading
    },
});

// POST /api/grading/grade - Grade an essay
router.post('/grade', ClerkExpressRequireAuth(), async (req, res) => {
    const { essayText, rubric, assignmentContext } = req.body;

    if (!essayText) return res.status(400).json({ error: 'Essay text is required' });

    const prompt = `
    You are an expert teacher grading a student essay.
    
    Assignment Context: "${assignmentContext || 'General Essay'}"
    
    Rubric:
    "${rubric || 'Standard 5-paragraph essay rubric'}"
    
    Student Essay:
    "${essayText}"
    
    Task:
    1. Grade the essay based on the rubric.
    2. Provide specific feedback for improvement.
    3. Identify 3 strengths and 3 areas for growth.
    4. Assign a letter grade and a percentage score.
    
    Return the result in JSON format:
    {
        "score": 85,
        "letterGrade": "B",
        "feedback": "...",
        "strengths": ["...", "...", "..."],
        "growthAreas": ["...", "...", "..."]
    }
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.candidates[0].content.parts[0].text;

        // Clean up markdown
        const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
        const gradeData = JSON.parse(jsonString);

        res.json(gradeData);
    } catch (error) {
        console.error('Grading Error:', error);
        res.status(500).json({ error: 'Failed to grade essay' });
    }
});

module.exports = router;
