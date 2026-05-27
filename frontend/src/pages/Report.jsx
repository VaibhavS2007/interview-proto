import React, { useMemo, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function MiniBar({ label, value, color }) {
  const [w, setW] = useState(0);
  useEffect(() => { const t = setTimeout(() => setW(((value || 0) / 10) * 100), 150); return () => clearTimeout(t); }, [value]);
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 5 }}>
        <span className="lbl" style={{ fontSize: 9 }}>{label}</span>
        <span style={{ fontSize: 11, color: 'var(--text-mid)', fontFamily: 'Rajdhani', fontWeight: 600 }}>{value ?? '—'}</span>
      </div>
      <div className="mbar-track">
        <div className="mbar-fill" style={{ width: `${w}%`, background: color }} />
      </div>
    </div>
  );
}

function ScoreBadge({ score }) {
  const color  = score >= 8 ? '#00ff99' : score >= 5 ? '#ffa726' : '#ff3366';
  const border = score >= 8 ? 'rgba(0,255,153,0.30)' : score >= 5 ? 'rgba(255,167,38,0.30)' : 'rgba(255,51,102,0.30)';
  const bg     = score >= 8 ? 'rgba(0,255,153,0.08)' : score >= 5 ? 'rgba(255,167,38,0.08)' : 'rgba(255,51,102,0.08)';
  return (
    <span className="score-badge" style={{ color, border: `1px solid ${border}`, background: bg }}>
      {score} <span style={{ color: 'rgba(255,255,255,0.28)', fontWeight: 400, fontSize: 11 }}>/10</span>
    </span>
  );
}

export default function Report() {
  const location = useLocation();
  const navigate = useNavigate();
  const { messages = [], role = 'Unknown Role', company = 'Unknown Company' } = location.state || {};

  const qaPairs = useMemo(() => {
    const pairs = [];
    for (let i = 0; i < messages.length; i++) {
      const msg = messages[i];
      if (msg.role === 'user' && msg.feedback) {
        const prev = messages[i - 1];
        if (prev?.role === 'assistant') {
          pairs.push({
            id: msg.id || i,
            question: prev.content,
            category: prev.category,
            questionNumber: prev.questionNumber,
            answer: msg.content,
            feedback: msg.feedback,
          });
        }
      }
    }
    return pairs;
  }, [messages]);

  const scores    = qaPairs.map(p => p.feedback?.score).filter(Boolean);
  const avgScore  = scores.length ? +(scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1) : null;
  const avgClarity   = qaPairs.length ? +(qaPairs.reduce((a, p) => a + (p.feedback?.communication_clarity || 0), 0) / qaPairs.length).toFixed(1) : null;
  const avgDepth     = qaPairs.length ? +(qaPairs.reduce((a, p) => a + (p.feedback?.technical_depth || 0), 0) / qaPairs.length).toFixed(1) : null;
  const avgRelevance = qaPairs.length ? +(qaPairs.reduce((a, p) => a + (p.feedback?.relevance || 0), 0) / qaPairs.length).toFixed(1) : null;

  const scoreColor = !avgScore ? '#fff' : avgScore >= 8 ? '#00ff99' : avgScore >= 5 ? '#ffa726' : '#ff3366';
  const scorePct   = avgScore ? (avgScore / 10) * 100 : 0;
  const C = 2 * Math.PI * 40;
  const [dashOff, setDashOff] = useState(C);
  useEffect(() => { const t = setTimeout(() => setDashOff(C - (scorePct / 100) * C), 400); return () => clearTimeout(t); }, [C, scorePct]);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--text-hi)', position: 'relative' }}>
      {/* Aurora */}
      <div className="aurora-1" /><div className="aurora-2" /><div className="aurora-3" />

      {/* Nav */}
      <nav className="sci-nav">
        <div className="nav-logo">
          <div className="nav-logo-icon">
            <svg width="14" height="14" fill="none" stroke="var(--cyan)" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
            </svg>
          </div>
          <span>MOCK <span style={{ color: 'var(--cyan)' }}>AI</span></span>
        </div>
        <span style={{
          fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 11, letterSpacing: '0.18em',
          textTransform: 'uppercase', padding: '5px 16px', borderRadius: 999,
          background: 'rgba(0,255,153,0.08)', border: '1px solid rgba(0,255,153,0.25)', color: '#00ff99',
        }}>
          SESSION COMPLETE
        </span>
      </nav>

      <main style={{ position: 'relative', zIndex: 1, maxWidth: 840, margin: '0 auto', padding: '76px 22px 60px' }}>

        {/* ── Hero Scorecard ── */}
        <div className="sci-card" style={{ padding: '36px 36px', marginBottom: 24, textAlign: 'center' }}>
          <div className="lbl-cyan" style={{ marginBottom: 8 }}>INTERVIEW SCORECARD</div>
          <h1 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 28, letterSpacing: '0.04em', marginBottom: 4 }}>
            {role}
          </h1>
          <p style={{ color: 'var(--text-mid)', fontSize: 14, fontFamily: 'Rajdhani', marginBottom: 30 }}>@ {company}</p>

          {avgScore !== null ? (
            <>
              {/* Circular ring */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 28 }}>
                <div style={{ position: 'relative', width: 130, height: 130 }}>
                  <svg width="130" height="130" viewBox="0 0 100 100" style={{ transform: 'rotate(-90deg)' }}>
                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="8" />
                    <circle
                      cx="50" cy="50" r="40" fill="none"
                      stroke={scoreColor} strokeWidth="8"
                      strokeDasharray={C} strokeDashoffset={dashOff}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1.6s ease', filter: `drop-shadow(0 0 10px ${scoreColor}90)` }}
                    />
                  </svg>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', textAlign: 'center' }}>
                    <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 32, color: scoreColor, lineHeight: 1, display: 'block', textShadow: `0 0 20px ${scoreColor}80` }}>
                      {avgScore}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--text-lo)', fontFamily: 'Rajdhani', fontWeight: 600 }}>/10</span>
                  </div>
                </div>
                <p style={{ fontSize: 11, color: 'var(--text-lo)', fontFamily: 'Rajdhani', letterSpacing: '0.08em' }}>
                  {qaPairs.length} ANSWERS SCORED
                </p>
              </div>

              {/* Skill bars */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 18, maxWidth: 480, margin: '0 auto' }}>
                <MiniBar label="Clarity"   value={avgClarity}   color="var(--cyan)" />
                <MiniBar label="Depth"     value={avgDepth}     color="var(--amber)" />
                <MiniBar label="Relevance" value={avgRelevance} color="rgba(255,255,255,0.5)" />
              </div>
            </>
          ) : (
            <p style={{ color: 'var(--text-mid)', marginBottom: 20 }}>No scored answers — transcript only.</p>
          )}
        </div>

        {/* ── Detailed Q&A ── */}
        {qaPairs.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="lbl" style={{ paddingLeft: 4, marginBottom: 4 }}>DETAILED BREAKDOWN</div>
            {qaPairs.map((pair, idx) => (
              <div key={pair.id} className="sci-card" style={{ overflow: 'hidden', padding: 0 }}>

                {/* Question header */}
                <div style={{ padding: '16px 22px', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                    <span className="lbl" style={{ fontSize: 9, color: 'var(--cyan)' }}>Q{idx + 1}</span>
                    {pair.category && (
                      <span style={{
                        fontFamily: 'Rajdhani', fontSize: 10, fontWeight: 700,
                        letterSpacing: '0.12em', textTransform: 'uppercase',
                        background: 'rgba(0,212,255,0.10)', border: '1px solid rgba(0,212,255,0.22)',
                        color: 'rgba(0,212,255,0.75)', padding: '2px 10px', borderRadius: 999,
                      }}>
                        {pair.category}
                      </span>
                    )}
                  </div>
                  <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, lineHeight: 1.65, fontFamily: 'Exo 2' }}>
                    {pair.question}
                  </p>
                </div>

                {/* Answer */}
                <div style={{ padding: '14px 22px', background: 'rgba(0,212,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                  <div className="lbl-cyan" style={{ marginBottom: 6, fontSize: 9 }}>YOUR ANSWER</div>
                  <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, lineHeight: 1.65, fontFamily: 'Exo 2' }}>
                    {pair.answer}
                  </p>
                </div>

                {/* Feedback */}
                <div style={{ padding: '16px 22px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ color: '#ffa726', fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.08em' }}>
                      ✦ AI FEEDBACK
                    </span>
                    <ScoreBadge score={pair.feedback.score} />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 12 }}>
                    <MiniBar label="Clarity"   value={pair.feedback.communication_clarity} color="var(--cyan)" />
                    <MiniBar label="Depth"     value={pair.feedback.technical_depth}       color="var(--amber)" />
                    <MiniBar label="Relevance" value={pair.feedback.relevance}             color="rgba(255,255,255,0.5)" />
                  </div>
                  {pair.feedback.what_was_good && (
                    <p style={{ fontSize: 12, color: 'rgba(0,255,153,0.60)', lineHeight: 1.65, marginBottom: 4 }}>
                      ✓ {pair.feedback.what_was_good}
                    </p>
                  )}
                  {pair.feedback.what_to_improve && (
                    <p style={{ fontSize: 12, color: 'var(--text-lo)', lineHeight: 1.65 }}>
                      → {pair.feedback.what_to_improve}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Transcript fallback */}
        {qaPairs.length === 0 && messages.length > 0 && (
          <div className="sci-card" style={{ overflow: 'hidden', padding: 0 }}>
            <div className="lbl" style={{ padding: '16px 22px 8px' }}>TRANSCRIPT</div>
            {messages.map((msg, i) => (
              <div key={i} style={{ padding: '12px 22px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                <div className="lbl" style={{ fontSize: 9, color: msg.role === 'assistant' ? 'rgba(0,212,255,0.60)' : 'var(--text-lo)', marginBottom: 4 }}>
                  {msg.role === 'assistant' ? 'KAI' : 'YOU'}
                </div>
                <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, lineHeight: 1.65 }}>{msg.content}</p>
              </div>
            ))}
          </div>
        )}

        {/* CTAs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 28 }}>
          <button className="btn-cyan" style={{ paddingLeft: 32, paddingRight: 32, fontSize: 13 }} onClick={() => navigate('/')}>
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7l7 7-7 7"/>
            </svg>
            START NEW SESSION
          </button>
          <button className="btn-ghost" style={{ paddingLeft: 24, paddingRight: 24 }} onClick={() => navigate('/')}>
            BACK TO HOME
          </button>
        </div>
      </main>
    </div>
  );
}
