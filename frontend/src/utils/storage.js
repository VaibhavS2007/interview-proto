// ── localStorage helpers ──────────────────────────────────────────────────────
const KEY = 'interviewai_sessions';

export const getSessions = () => {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); }
  catch { return []; }
};

export const addSession = (session) => {
  const sessions = getSessions();
  sessions.push(session);
  localStorage.setItem(KEY, JSON.stringify(sessions));
};

export const clearSessions = () => {
  localStorage.removeItem(KEY);
};

export const generateId = () => Math.random().toString(36).substring(2, 11);

// ── Stats computation from raw sessions ───────────────────────────────────────
const mean = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
const fmt  = (n)   => +n.toFixed(1);

export const computeStats = (sessions) => {
  if (!sessions.length) return null;

  const textSessions = sessions.filter(s => s.mode === 'text');
  const allAnswers   = textSessions.flatMap(s => s.answers || []);
  const allScores    = sessions.map(s => s.overallScore).filter(Boolean);

  const avgScore  = fmt(mean(allScores));
  const clarity   = fmt(mean(allAnswers.map(a => a.communication_clarity).filter(Boolean)));
  const depth     = fmt(mean(allAnswers.map(a => a.technical_depth).filter(Boolean)));
  const relevance = fmt(mean(allAnswers.map(a => a.relevance).filter(Boolean)));

  // Trend: avg of last 3 vs previous 3
  const recent = mean(allScores.slice(-3));
  const prev   = mean(allScores.slice(-6, -3));
  const trend  = prev > 0 ? fmt(recent - prev) : 0;

  // Category breakdown (text sessions only)
  const byCategory = {};
  ['behavioral', 'technical', 'situational'].forEach(cat => {
    const catA = allAnswers.filter(a => a.category?.toLowerCase().includes(cat));
    byCategory[cat] = catA.length ? fmt(mean(catA.map(a => a.score))) : null;
  });

  // Weak areas: lowest-scoring skills below 7
  const skills = [
    { key: 'technical_depth',       label: 'Technical Depth', avg: depth },
    { key: 'communication_clarity', label: 'Clarity',         avg: clarity },
    { key: 'relevance',             label: 'Relevance',       avg: relevance },
  ].filter(s => s.avg > 0).sort((a, b) => a.avg - b.avg);

  const weakAreas   = skills.filter(s => s.avg < 7).slice(0, 2).map(s => s.key);
  const strongAreas = skills.filter(s => s.avg >= 7.5).map(s => s.label);

  // Score-over-time for line chart
  const scoreTrend = sessions.map((s, i) => ({
    n:     i + 1,
    score: s.overallScore ? fmt(s.overallScore) : null,
    label: `${s.role} @ ${s.company}`,
  }));

  return {
    totalSessions: sessions.length,
    avgScore,
    trend,
    bySkill: { clarity, depth, relevance },
    byCategory,
    weakAreas,
    strongAreas,
    scoreTrend,
    recentSessions: [...sessions].reverse().slice(0, 5),
  };
};
