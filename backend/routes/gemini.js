const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini with API key from environment
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || 'dummy_key');

router.post('/voice', async (req, res) => {
  // Voice proxy route placeholder
  res.json({ message: "Gemini voice proxy route is active. Implementation pending." });
});

module.exports = router;
