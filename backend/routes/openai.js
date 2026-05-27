const express = require('express');
const router = express.Router();
const Groq = require('groq-sdk');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Groq model — fast and free-tier friendly
const CHAT_MODEL = 'llama-3.3-70b-versatile';

// ─── POST /api/chat ────────────────────────────────────────────────────────────
router.post('/chat', async (req, res) => {
  const { role, company, conversationHistory, weakAreas, interviewMode } = req.body;

  const modeInstruction = interviewMode === 'behavioral'
    ? '\n\nMODE: Behavioral only. Ask ONLY behavioral/situational questions (STAR method, past experience, soft skills). Do NOT ask technical or coding questions.'
    : interviewMode === 'technical'
    ? '\n\nMODE: Technical only. Ask ONLY technical questions (system design, algorithms, domain knowledge, coding concepts). Do NOT ask behavioral/personal questions.'
    : ''; // mixed = default balanced behavior

  const adaptiveInstruction = weakAreas?.length
    ? `\n\nADAPTIVE TARGETING — This candidate's weak areas based on past sessions: [${weakAreas.join(', ')}].
- If "technical_depth" is weak → ask for specifics, metrics, implementation details, trade-offs
- If "communication_clarity" is weak → ask them to explain to a non-technical stakeholder
- If "relevance" is weak → probe whether their answer actually addresses the question asked
Bias your next question to challenge and improve these areas.`
    : '';

  const systemPrompt = `You are an expert technical interviewer. The candidate is applying for: ${role} at ${company}.

Interview style calibration:
- FAANG/big tech: algorithmic depth, system design, behavioral STAR
- Startup: hands-on pragmatism, ownership, shipping speed
- Consulting: communication clarity, structured thinking, case reasoning
- Default: balanced technical + behavioral

Your job:
1. Generate ONE interview question at a time
2. After receiving the answer, decide: dig_deeper | pivot | accept_advance
3. dig_deeper: ask a probing follow-up on the same topic
4. pivot: transition to a new topic based on what the answer revealed
5. accept_advance: move to next question category

Always respond ONLY with valid JSON in this exact format (no extra text):
{
  "question": "Your next question here",
  "action": "dig_deeper",
  "category": "behavioral",
  "rationale": "Why this question"
}

Keep questions conversational. Do not repeat questions. Max 8 questions per session.${modeInstruction}${adaptiveInstruction}`;

  try {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...(conversationHistory || []),
    ];

    const completion = await groq.chat.completions.create({
      model: CHAT_MODEL,
      messages,
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const content = completion.choices[0].message.content;
    const parsed = JSON.parse(content);
    res.json(parsed);

  } catch (error) {
    console.error('Groq /chat error:', error?.status, error?.message);
    // Graceful fallback so the UI never breaks
    res.json({
      question: `Tell me about a challenging project you worked on as a ${role} at ${company}. What was your specific contribution?`,
      action: 'accept_advance',
      category: 'behavioral',
      rationale: 'Fallback response',
    });
  }
});

// ─── POST /api/feedback ────────────────────────────────────────────────────────
router.post('/feedback', async (req, res) => {
  const { role, company, question, answer } = req.body;

  const systemPrompt = `You are evaluating a job interview answer. Be specific and constructive.

Question: "${question}"
Answer: "${answer}"

Respond ONLY with valid JSON in this exact format (no extra text):
{
  "score": 7,
  "communication_clarity": 8,
  "technical_depth": 6,
  "relevance": 7,
  "what_was_good": "You clearly explained the outcome and used concrete numbers.",
  "what_to_improve": "You didn't mention your specific role vs the team's contribution.",
  "suggested_structure": "Try the STAR method: Situation → Task → Action → Result.",
  "practice_topics": ["conflict resolution", "stakeholder communication"]
}

Score 1-10. Be honest. Generic feedback is useless.`;

  try {
    const completion = await groq.chat.completions.create({
      model: CHAT_MODEL,
      messages: [{ role: 'system', content: systemPrompt }],
      response_format: { type: 'json_object' },
      temperature: 0.5,
    });

    const content = completion.choices[0].message.content;
    const parsed = JSON.parse(content);
    res.json(parsed);

  } catch (error) {
    console.error('Groq /feedback error:', error?.status, error?.message);
    res.json({
      score: 7,
      communication_clarity: 7,
      technical_depth: 6,
      relevance: 7,
      what_was_good: 'You gave a clear and structured response.',
      what_to_improve: 'Try to include specific metrics or outcomes to strengthen your answer.',
      suggested_structure: 'Use STAR: Situation → Task → Action → Result.',
      practice_topics: ['impact metrics', 'stakeholder communication'],
    });
  }
});

module.exports = router;
