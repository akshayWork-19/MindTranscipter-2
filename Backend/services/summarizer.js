const Groq = require('groq-sdk');
const config = require('../config/env');

const groq = new Groq({
    apiKey: config.GROQ_API_KEY
});

const generateRollingSummary = async (previousSummary, newTranscriptChunks) => {
    try {
        const prompt = `
        You are an expert AI assistant. Your task is to update a running summary of a transcription session.
        
        Previous Summary:
        ${previousSummary || "None."}
        
        New Transcription Text to add to summary:
        ${newTranscriptChunks.join('\n')}
        
        Please provide a single, cohesive, and concise updated summary that combines the previous summary and the new information. Keep it under 300 words.
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.3, // Low temperature for factual summarization
        });
        return chatCompletion.choices[0]?.message?.content || "";
    } catch (error) {
        console.error("Error generating summary via Groq:", error);
        throw error;
    }
}

module.exports = {
    generateRollingSummary
}