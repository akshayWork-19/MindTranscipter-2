const express = require('express');
const router = express.Router();
const { createSession, updateSessionContent, getSessions, getSessionById, finalizeSession, deleteSession } = require('../Controllers/sessionController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getSessions);
router.get('/:id', getSessionById);
router.post('/', createSession);
router.post('/:id/finalize', finalizeSession);  // End session + push to Cognee
router.put('/:id', updateSessionContent);
router.delete('/:id', deleteSession);
module.exports = router;