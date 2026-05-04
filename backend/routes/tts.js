const express = require('express');
const router = express.Router();

const INWORLD_API_KEY = process.env.INWORLD_API_KEY;
const INWORLD_VOICE_ID = process.env.INWORLD_VOICE_ID || 'Ashley'; // professional neutral voice
const INWORLD_MODEL = 'inworld-tts-1.5-mini'; // mini = faster, max = higher quality

router.post('/tts', async (req, res) => {
  const { text } = req.body;
  if (!text) return res.status(400).json({ error: 'text is required' });

  if (!INWORLD_API_KEY) {
    return res.status(503).json({ error: 'INWORLD_API_KEY not configured' });
  }

  try {
    const response = await fetch('https://api.inworld.ai/tts/v1/voice', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${INWORLD_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text,
        voiceId: INWORLD_VOICE_ID,
        modelId: INWORLD_MODEL,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('[Inworld TTS] API error:', response.status, errText);
      return res.status(response.status).json({ error: errText });
    }

    const data = await response.json();

    // Inworld returns base64-encoded audio in data.audioContent
    if (!data.audioContent) {
      console.error('[Inworld TTS] No audioContent in response:', data);
      return res.status(500).json({ error: 'No audio returned from Inworld' });
    }

    // Decode base64 and send as audio/mp3
    const audioBuffer = Buffer.from(data.audioContent, 'base64');
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.send(audioBuffer);

  } catch (err) {
    console.error('[Inworld TTS] Error:', err.message);
    res.status(500).json({ error: 'Failed to generate speech' });
  }
});

module.exports = router;
