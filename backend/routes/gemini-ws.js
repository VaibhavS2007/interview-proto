const WebSocket = require('ws');

function setupGeminiWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: '/api/gemini/voice' });

  wss.on('connection', (clientWs, req) => {
    console.log('Client connected to Gemini WebSocket Proxy');

    // Extract role and company from query parameters
    const url = new URL(req.url, `http://${req.headers.host}`);
    const role = url.searchParams.get('role') || 'Candidate';
    const company = url.searchParams.get('company') || 'a company';

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.error('GEMINI_API_KEY is missing');
      clientWs.close(1011, 'Internal Server Error: Missing API Key');
      return;
    }

    // Connect to Gemini Live API
    const geminiWsUrl = `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${apiKey}`;
    const geminiWs = new WebSocket(geminiWsUrl);

    geminiWs.on('open', () => {
      console.log('Connected to Gemini Live API');
      
      const setupMessage = {
        "setup": {
          "model": "models/gemini-2.0-flash-live-001",
          "generation_config": { "response_modalities": ["AUDIO"] },
          "system_instruction": {
            "parts": [{ "text": `You are a professional job interviewer. Ask one question at a time. After the candidate answers, give brief spoken feedback then ask the next question. Keep a natural conversational tone. The role is: ${role} at ${company}.` }]
          }
        }
      };
      
      geminiWs.send(JSON.stringify(setupMessage));
    });

    // Handle messages from Gemini (forward to client)
    geminiWs.on('message', (data) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(data.toString());
      }
    });

    geminiWs.on('close', (code, reason) => {
      const msg = reason?.toString() || '';
      console.log(`Gemini Live API connection closed. Code: ${code}, Reason: ${msg}`);
      if (clientWs.readyState === WebSocket.OPEN) {
        // Send error details to client before closing
        try {
          clientWs.send(JSON.stringify({ 
            error: true, 
            code, 
            message: msg || 'Gemini Live API session ended. The API key may not have Live API access enabled.'
          }));
        } catch (_) {}
        setTimeout(() => {
          if (clientWs.readyState === WebSocket.OPEN) clientWs.close();
        }, 100);
      }
    });

    geminiWs.on('error', (error) => {
      console.error('Gemini Live API WebSocket error:', error);
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.close(1011, 'Upstream Error');
      }
    });

    // Handle messages from Client (forward to Gemini)
    clientWs.on('message', (message) => {
      const base64chunk = message.toString();

      const audioPayload = {
        "realtime_input": {
          "media_chunks": [{
            "data": base64chunk,
            "mime_type": "audio/pcm"
          }]
        }
      };

      if (geminiWs.readyState === WebSocket.OPEN) {
        geminiWs.send(JSON.stringify(audioPayload));
      }
    });

    clientWs.on('close', () => {
      console.log('Client disconnected from proxy');
      if (geminiWs.readyState === WebSocket.OPEN) {
        geminiWs.close();
      }
    });

    clientWs.on('error', (error) => {
      console.error('Client WebSocket error:', error);
      if (geminiWs.readyState === WebSocket.OPEN) {
        geminiWs.close();
      }
    });
  });
}

module.exports = { setupGeminiWebSocket };
