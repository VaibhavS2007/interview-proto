const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');

const openaiRoutes = require('./routes/openai');
const geminiRoutes = require('./routes/gemini');
const ttsRoutes = require('./routes/tts');
const { setupGeminiWebSocket } = require('./routes/gemini-ws');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Routes — must come BEFORE static serving
app.use('/api', openaiRoutes);
app.use('/api', ttsRoutes);
app.use('/api/gemini', geminiRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
});

// Serve static assets from frontend build (after API routes)
app.use(express.static(path.join(__dirname, '../frontend/dist')));

// Wildcard fallback: serve React index.html for any unmatched GET (client-side routing)
app.use((req, res, next) => {
  if (req.method === 'GET') {
    res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
  } else {
    res.status(404).json({ error: 'Not Found' });
  }
});

const server = app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

// Attach WebSocket server
setupGeminiWebSocket(server);

// Prevent any uncaught error from crashing the whole server
process.on('uncaughtException', (err) => {
  console.error('[SERVER] Uncaught Exception — keeping server alive:', err.message);
});
process.on('unhandledRejection', (reason) => {
  console.error('[SERVER] Unhandled Rejection — keeping server alive:', reason?.message || reason);
});
