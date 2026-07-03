const { addMemoryToCognee, queryCogneeMemory } = require('../services/cogneeService');
const Groq = require('groq-sdk');
const config = require('../config/env');

const groq = new Groq({
    apiKey: config.GROQ_API_KEY
});

const saveMemory = async (req, res) => {
    const { text } = req.body;
    try {
        await addMemoryToCognee(req.user._id, text);
        return res.status(200).json({
            message: "Memory saved successfully!"
        });
    } catch (error) {
        return res.status(500).json({
            error: "Failed to save memory"
        });
    }
}

const askQuestion = async (req, res) => {
    const { question } = req.body;
    try {
        const relevantMemories = await queryCogneeMemory(req.user._id, question);
        const contextString = relevantMemories.map(m => {
            if (m.search_result && Array.isArray(m.search_result)) {
                return m.search_result.join('\n');
            }
            return '';
        }).join('\n\n');
        const prompt = `
        You are an AI assistant. The user is asking a question about their past transcription sessions.
        
        Relevant Past Memories retrieved by Cognee:
        ${contextString || "No relevant past memories found."}
        
        User's Question:
        ${question}
        
        Please answer the question based ONLY on the past memories provided. If the answer is not in the memories, say so.
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: 'user', content: prompt }],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.5,
        });

        return res.status(200).json({
            answer: chatCompletion.choices[0]?.message?.content,
            retrievedContext: relevantMemories
        })

    } catch (error) {
        res.status(500).json({ error: "Failed to process question" });
    }
};
module.exports = { saveMemory, askQuestion };