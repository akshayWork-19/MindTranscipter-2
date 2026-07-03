const Session = require('../models/Session');
const { generateRollingSummary } = require('../services/summarizer');
const { addMemoryToCognee } = require('../services/cogneeService');

const createSession = async (req, res) => {
    try {
        const session = await Session.create({
            user: req.user._id,
            // content and summary both have defaults in the model
        });
        res.status(201).json(session);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to create session" });
    }
}

const getSessions = async (req, res) => {
    try {
        const sessions = await Session.find({ user: req.user._id, isDeleted: { $ne: true } }).sort({ createdAt: -1 });
        res.status(200).json(sessions);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch sessions' });
    }
}

const getSessionById = async (req, res) => {
    try {
        const session = await Session.findById(req.params.id);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        if (session.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'Not authorized' });
        }
        res.status(200).json(session);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch session' });
    }
}


const updateSessionContent = async (req, res) => {
    const { newText } = req.body;
    const sessionId = req.params.id;
    try {
        const session = await Session.findById(sessionId);
        if (!session) {
            return res.status(404).json({ error: 'Session not found' });
        }
        // Ensure the user owns this session
        if (session.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'Not authorized' });
        }
        // Append new text
        session.content += `\n${newText}`;
        // Basic heuristic: If content length > 4000 characters, trigger summarization
        if (session.content.length > 4000) {
            console.log("Triggering rolling summary...");
            const chunksToSummarize = [session.content]; // In a real app, you'd slice the older parts

            const updatedSummary = await generateRollingSummary(session.summary, chunksToSummarize);

            session.summary = updatedSummary;
            // Optionally, clear out the summarized portion of 'content' to save space, 
            // but we'll keep it for now so we have the full transcript history.
        }
        await session.save();
        res.status(200).json(session);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Failed to update session" });
    }
}

// Helper: format date/day metadata for Cognee
const formatSessionMetadata = (session) => {
    const date = new Date(session.createdAt);
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];

    const dayOfWeek = dayNames[date.getDay()];
    const dayOfMonth = date.getDate();
    const month = monthNames[date.getMonth()];
    const year = date.getFullYear();
    const timeStr = date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    return {
        dayOfWeek,
        formattedDate: `${dayOfWeek}, ${dayOfMonth} ${month} ${year}`,
        time: timeStr,
    };
};

// @desc   Finalize session: generate final summary + push to Cognee
// @route  POST /api/sessions/:id/finalize
// @access Private
const finalizeSession = async (req, res) => {
    const sessionId = req.params.id;
    try {
        const session = await Session.findById(sessionId);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        if (session.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'Not authorized' });
        }
        if (session.finalized) {
            return res.status(200).json({ message: 'Session already finalized', session });
        }
        if (!session.content || session.content.trim().length === 0) {
            return res.status(400).json({ error: 'Session has no content to finalize' });
        }

        // 1. Generate the final comprehensive summary via Groq
        console.log(`Generating final summary for session ${sessionId}...`);
        const finalSummary = await generateRollingSummary(session.summary, [session.content]);
        session.summary = finalSummary;

        // 2. Build a rich text block for Cognee with date/day metadata
        const meta = formatSessionMetadata(session);
        const cogneeText = [
            `SESSION RECORD`,
            `Session ID: ${session._id}`,
            `Date: ${meta.formattedDate}`,
            `Day: ${meta.dayOfWeek}`,
            `Time: ${meta.time}`,
            ``,
            `SUMMARY:`,
            finalSummary,
            ``,
            `FULL TRANSCRIPT:`,
            session.content,
        ].join('\n');

        // 3. Upload to Cognee (add + cognify) — run in background so API responds fast
        console.log(`Sending session ${sessionId} to Cognee...`);
        addMemoryToCognee(req.user._id, cogneeText).catch((err) => {
            console.error(`Background Cognee upload failed for session ${sessionId}:`, err.message);
        });

        // 4. Mark session as finalized and save
        session.finalized = true;
        await session.save();

        res.status(200).json({ message: 'Session finalized successfully', session });
    } catch (error) {
        console.error('Error finalizing session:', error);
        res.status(500).json({ error: 'Failed to finalize session' });
    }
};

const deleteSession = async (req, res) => {
    try {
        const session = await Session.findById(req.params.id);
        if (!session) return res.status(404).json({ error: 'Session not found' });
        if (session.user.toString() !== req.user._id.toString()) {
            return res.status(401).json({ error: 'Not authorized' });
        }
        
        session.isDeleted = true;
        await session.save();
        
        res.status(200).json({ message: 'Session deleted' });
    } catch (error) {
        console.error('Error deleting session:', error);
        res.status(500).json({ error: 'Failed to delete session' });
    }
};

module.exports = {
    createSession,
    getSessions,
    getSessionById,
    updateSessionContent,
    finalizeSession,
    deleteSession
}