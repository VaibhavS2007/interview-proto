require('dotenv').config();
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

// Routes
app.use('/api', openaiRoutes);
app.use('/api', ttsRoutes);
app.use('/api/gemini', geminiRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Backend is running' });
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
