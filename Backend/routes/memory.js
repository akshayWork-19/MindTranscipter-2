const express = require('express');
const router = express.Router();
const { saveMemory, askQuestion } = require('../Controllers/memoryController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.post('/add', saveMemory);
router.post('/ask', askQuestion);

module.exports = router;
