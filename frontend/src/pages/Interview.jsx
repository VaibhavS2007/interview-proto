import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useInterview } from '../hooks/useInterview';
import { VoiceUI } from '../components/VoiceUI';
import { getSessions, computeStats, addSession, generateId } from '../utils/storage';

// ── Typewriter ─────────────────────────────────────────────────────────────
const Typewriter = ({ text, onTick }) => {
  const [displayed, setDisplayed] = useState('');
  const tickRef = useRef(onTick);
  useEffect(() => { tickRef.current = onTick; });
  useEffect(() => {
    let i = 0; setDisplayed('');
    const iv = setInterval(() => {
      if (i < text.length) { setDisplayed(p => p + text.charAt(i)); tickRef.current?.(); i++; }
      else clearInterval(iv);
    }, 18);
    return () => clearInterval(iv);
  }, [text]);
  return <span>{displayed}</span>;
};

// ── Mini Bar ───────────────────────────────────────────────────────────────
function MiniBar({ label, val, color }) {
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
        <span className="lbl" style={{ fontSize: 9 }}>{label}</span>
        <span style={{ fontSize: 11, color: 'var(--text-mid)', fontFamily: 'Rajdhani', fontWeight: 600 }}>
          {val?.toFixed ? val.toFixed(1) : val}
        </span>
      </div>
      <div className="mbar-track">
        <div className="mbar-fill" style={{ width: `${((val || 0) / 10) * 100}%`, background: color }} />
      </div>
    </div>
  );
}

// ── Feedback Card ──────────────────────────────────────────────────────────
function FeedbackCard({ feedback, onRetry }) {
  const [open, setOpen] = useState(true);
  if (!feedback) return null;
  const s = feedback.score;
  const scoreColor = s >= 8 ? '#00ff99' : s >= 5 ? '#ffa726' : '#ff3366';
  return (
    <div className="feedback-card msg-in" style={{ marginTop: 8, maxWidth: '74%', alignSelf: 'flex-end', width: '100%' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', background: 'none', border: 'none', cursor: 'pointer' }}
      >
        <span style={{ color: '#ffa726', fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.08em', display: 'flex', alignItems: 'center', gap: 6 }}>
          ✦ AI ANALYSIS
        </span>
        <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 13, color: scoreColor, background: 'rgba(0,0,0,0.3)', padding: '2px 10px', borderRadius: 6 }}>
          {s} <span style={{ color: 'rgba(255,255,255,0.25)', fontWeight: 400, fontSize: 11 }}>/10</span>
        </span>
      </button>
      {open && (
        <div style={{ padding: '0 16px 14px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginTop: 12, marginBottom: 10 }}>
            <MiniBar label="Clarity"   val={feedback.communication_clarity} color="var(--cyan)" />
            <MiniBar label="Depth"     val={feedback.technical_depth}       color="var(--amber)" />
            <MiniBar label="Relevance" val={feedback.relevance}             color="rgba(255,255,255,0.5)" />
          </div>
          {feedback.what_was_good && (
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.50)', lineHeight: 1.65, marginBottom: 4 }}>
              {feedback.what_was_good}
            </p>
          )}
          {feedback.what_to_improve && (
            <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.32)', lineHeight: 1.65, marginBottom: 6 }}>
              {feedback.what_to_improve}
            </p>
          )}
          {onRetry && (
            <button onClick={onRetry} style={{ fontSize: 11, color: 'var(--cyan)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: '0.04em' }}>
              ↻ Try again with a better answer
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ── Main ───────────────────────────────────────────────────────────────────
export default function Interview() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, company, interviewMode = 'mixed' } = location.state || {};

  const [mode, setMode] = useState('text');
  const [input, setInput] = useState('');
  const [retryMode, setRetryMode] = useState(null);
  const [connectionError, setConnectionError] = useState(null);
  const [retryInput, setRetryInput] = useState('');
  const chatEndRef = useRef(null);
  const hasStarted = useRef(false);
  const sessionSaved = useRef(false);

  const weakAreas = useRef(computeStats(getSessions())?.weakAreas || []).current;
  const { conversationHistory, isLoading, sendAnswer, retryAnswer, category, questionCount } =
    useInterview(role, company, weakAreas, interviewMode);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [conversationHistory, isLoading, scrollToBottom]);

  useEffect(() => {
    if (!role || !company) { navigate('/'); return; }
    if (!hasStarted.current) {
      hasStarted.current = true;
      setConnectionError(null);
      sendAnswer(null).catch(e => {
        console.error(e);
        hasStarted.current = false;
        setConnectionError(e?.message || 'Could not connect to the interview server. Please make sure the backend is running on port 5001.');
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, company]);

  useEffect(() => {
    if (questionCount >= 8 && !sessionSaved.current) {
      sessionSaved.current = true;
      const pairs = [];
      for (let i = 1; i < conversationHistory.length; i++) {
        const msg = conversationHistory[i];
        if (msg.role === 'user' && msg.feedback) {
          const prev = conversationHistory[i - 1];
          if (prev?.role === 'assistant') {
            pairs.push({
              question: prev.content, category: prev.category || 'general',
              answer: msg.content, score: msg.feedback.score,
              communication_clarity: msg.feedback.communication_clarity,
              technical_depth: msg.feedback.technical_depth,
              relevance: msg.feedback.relevance,
              what_was_good: msg.feedback.what_was_good,
              what_to_improve: msg.feedback.what_to_improve,
            });
          }
        }
      }
      const scores = pairs.map(p => p.score).filter(Boolean);
      const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
      addSession({ id: generateId(), role, company, mode: 'text', date: new Date().toISOString(), overallScore: +avg.toFixed(1), answers: pairs });
      setTimeout(() => navigate('/report', { state: { messages: conversationHistory, role, company } }), 5000);
    }
  }, [questionCount, conversationHistory, role, company, navigate]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    const val = input; setInput('');
    try { await sendAnswer(val); } catch { setInput(val); }
  };

  const handleRetrySubmit = async (e) => {
    e?.preventDefault();
    if (!retryInput.trim() || isLoading) return;
    const { messageId } = retryMode;
    const val = retryInput; setRetryMode(null); setRetryInput('');
    try { await retryAnswer(messageId, val); } catch (err) { console.error(err); }
  };

  const lastAIId = [...conversationHistory].reverse().find(m => m.role === 'assistant')?.id;

  // Stage calculation
  const STAGES = interviewMode === 'technical'
    ? ['Intro', 'Concepts', 'Coding', 'System', 'Review', 'Done']
    : interviewMode === 'behavioral'
    ? ['Intro', 'Rapport', 'Situation', 'Behavior', 'Reflect', 'Done']
    : ['Intro', 'Warmup', 'Coding', 'Analysis', 'Review', 'Done'];

  const stageIdx = Math.min(Math.floor((questionCount / 8) * 5), questionCount >= 8 ? 5 : 4);
  const progressPct = Math.round((questionCount / 8) * 100);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>
      {/* Aurora */}
      <div className="aurora-1" style={{ opacity: 0.55 }} />
      <div className="aurora-2" style={{ opacity: 0.45 }} />
      <div className="aurora-3" style={{ opacity: 0.35 }} />

      {/* Nav */}
      <nav className="sci-nav" style={{ position: 'relative', zIndex: 10 }}>
        <div className="nav-logo">
          <div className="nav-logo-icon">
            <svg width="14" height="14" fill="none" stroke="var(--cyan)" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
            </svg>
          </div>
          <span>MOCK <span style={{ color: 'var(--cyan)' }}>AI</span></span>
        </div>

        {/* center: mode tabs */}
        <div style={{ display: 'flex', background: 'rgba(255,255,255,0.04)', borderRadius: 999, padding: '3px', gap: 2 }}>
          {[
            { id: 'text',  label: 'TEXT',  icon: 'M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z' },
            { id: 'voice', label: 'VOICE', icon: 'M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z' },
          ].map(t => (
            <button
              key={t.id} onClick={() => setMode(t.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 16px', borderRadius: 999, border: 'none',
                background: mode === t.id ? 'rgba(0,212,255,0.65)' : 'transparent',
                color: mode === t.id ? '#fff' : 'var(--text-mid)',
                fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 11,
                letterSpacing: '0.10em', cursor: 'pointer', transition: 'all 0.2s',
                boxShadow: mode === t.id ? '0 0 14px rgba(0,212,255,0.40)' : 'none',
              }}
            >
              <svg width="11" height="11" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={t.icon} />
              </svg>
              {t.label}
            </button>
          ))}
        </div>

        <button className="btn-end" onClick={() => navigate('/')}>
          <span className="pulse-red" style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--red)', marginRight: 6 }} />
          END SESSION
        </button>
      </nav>

      {/* Content */}
      <div style={{ flex: 1, overflow: 'hidden', position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', padding: '12px 20px 0' }}>

        {/* Progress Card */}
        <div className="sci-card" style={{ padding: '14px 20px', marginBottom: 10, flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div className="chat-av chat-av-ai" style={{ fontSize: 10, fontFamily: 'Rajdhani', fontWeight: 700 }}>KAI</div>
              <div>
                <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 15, color: 'var(--text-hi)' }}>AI Interviewer</div>
                <div style={{ fontSize: 10, color: 'var(--text-lo)', fontFamily: 'Rajdhani', letterSpacing: '0.05em' }}>
                  {role} @ {company}
                  {category && <span style={{ color: 'var(--cyan)', marginLeft: 8, textTransform: 'uppercase' }}>· {category}</span>}
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontFamily: 'Rajdhani', fontSize: 13, color: 'var(--text-mid)' }}>
                Progress: <span style={{ color: 'var(--cyan)', fontWeight: 700 }}>{progressPct}%</span>
              </span>
              <span style={{ fontFamily: 'Rajdhani', fontSize: 12, color: 'var(--text-lo)' }}>
                Q {Math.min(questionCount, 8)} / 8
              </span>
            </div>
          </div>

          {/* Horizontal stages */}
          <div className="hprog" style={{ padding: '2px 16px' }}>
            <div className="hprog-line" />
            <div className="hprog-fill" style={{ width: `${Math.min((stageIdx / (STAGES.length - 1)) * 100, 100)}%` }} />
            {STAGES.map((st, i) => {
              const cls = i < stageIdx ? 'done' : i === stageIdx ? 'active' : '';
              return (
                <div key={st} className={`hprog-item ${cls}`}>
                  <div className={`hnode ${cls}`} />
                  <span className="hnode-lbl">{st}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Voice or Text */}
        {mode === 'voice' ? (
          <div style={{ flex: 1, overflowY: 'auto' }}>
            <VoiceUI role={role} company={company} />
          </div>
        ) : (
          <>
            {/* Chat area */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0' }}>
              <div style={{ maxWidth: 760, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 16, padding: '6px 4px' }}>

                {/* Connection error state */}
                {connectionError && conversationHistory.length === 0 && !isLoading && (
                  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:14,padding:'40px 20px',textAlign:'center' }}>
                    <div style={{ width:56,height:56,borderRadius:'50%',background:'rgba(255,40,80,0.08)',border:'1px solid rgba(255,40,80,0.22)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                      <svg width="24" height="24" fill="none" stroke="#ff5577" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                      </svg>
                    </div>
                    <div>
                      <p style={{ fontFamily:'Rajdhani',fontWeight:700,fontSize:15,color:'#ff5577',letterSpacing:'0.06em',marginBottom:6 }}>CONNECTION FAILED</p>
                      <p style={{ fontSize:13,color:'rgba(255,255,255,0.40)',lineHeight:1.65,maxWidth:340 }}>{connectionError}</p>
                    </div>
                    <button className="btn-cyan" style={{ fontSize:12,padding:'8px 24px',borderRadius:8 }} onClick={() => { hasStarted.current=false; setConnectionError(null); sendAnswer(null).catch(e=>setConnectionError(e?.message||'Connection failed')); }}>
                      ↻ RETRY
                    </button>
                  </div>
                )}

                {/* Initialising state */}
                {!connectionError && conversationHistory.length === 0 && isLoading && (
                  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:14,padding:'60px 20px',textAlign:'center' }}>
                    <div style={{ display:'flex',gap:7 }}>
                      {[0,0.2,0.4].map((d,i) => <div key={i} className="dot-bounce" style={{ width:10,height:10,borderRadius:'50%',background:'rgba(0,212,255,0.60)',animationDelay:`${d}s` }}/>)}
                    </div>
                    <p style={{ fontFamily:'Rajdhani',fontWeight:600,fontSize:12,color:'var(--text-lo)',letterSpacing:'0.12em' }}>KAI IS PREPARING YOUR SESSION...</p>
                  </div>
                )}

                {conversationHistory.map((msg) => {
                  const isLastAI = msg.id === lastAIId;

                  if (msg.role === 'assistant') return (
                    <div key={msg.id} className="msg-in">
                      {msg.category && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, paddingLeft: 46 }}>
                          <span className="lbl" style={{ fontSize: 9 }}>Q{msg.questionNumber}</span>
                          <span style={{ fontFamily: 'Rajdhani', fontSize: 10, fontWeight: 700, letterSpacing: '0.10em', textTransform: 'uppercase', color: 'rgba(0,212,255,0.55)' }}>{msg.category}</span>
                        </div>
                      )}
                      <div className="chat-ai-row">
                        <div className="chat-av chat-av-ai" style={{ fontSize: 9, fontFamily: 'Rajdhani', fontWeight: 700 }}>KAI</div>
                        <div>
                          <div className="chat-name-ai">KAI</div>
                          <div className="bubble-ai">
                            {isLastAI && !isLoading
                              ? <Typewriter text={msg.content} onTick={scrollToBottom} />
                              : msg.content}
                          </div>
                        </div>
                      </div>
                    </div>
                  );

                  if (msg.role === 'user') return (
                    <div key={msg.id} className="msg-in" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
                      <div className="chat-user-row">
                        <div className="chat-av chat-av-user" style={{ fontSize: 9, fontFamily: 'Rajdhani', fontWeight: 700 }}>YOU</div>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                          <div className="chat-name-user">You</div>
                          <div className="bubble-user">{msg.content}</div>
                        </div>
                      </div>
                      {msg.feedback && (
                        <div style={{ width: '100%', maxWidth: '74%', display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                          <FeedbackCard
                            feedback={msg.feedback}
                            onRetry={() => { setRetryMode({ messageId: msg.id }); setRetryInput(''); }}
                          />
                        </div>
                      )}
                      {retryMode?.messageId === msg.id && (
                        <form onSubmit={handleRetrySubmit} style={{ width: '100%', maxWidth: '74%', display: 'flex', gap: 8 }}>
                          <div className="sci-card" style={{ flex: 1, padding: '8px 12px', border: '1px solid rgba(0,212,255,0.25)' }}>
                            <textarea
                              autoFocus value={retryInput}
                              onChange={e => setRetryInput(e.target.value)}
                              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleRetrySubmit(); } }}
                              placeholder="Type your improved answer..."
                              rows={2}
                              style={{ width: '100%', background: 'transparent', border: 'none', outline: 'none', color: 'var(--text-hi)', fontSize: 13, resize: 'none', fontFamily: 'Exo 2' }}
                            />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <button type="submit" disabled={!retryInput.trim() || isLoading} className="btn-cyan" style={{ padding: '7px 14px', fontSize: 11, borderRadius: 8 }}>Submit</button>
                            <button type="button" onClick={() => setRetryMode(null)} className="btn-ghost" style={{ padding: '6px 14px', fontSize: 11, borderRadius: 8 }}>Cancel</button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                  return null;
                })}

                {/* Loading dots */}
                {isLoading && (
                  <div className="msg-in chat-ai-row">
                    <div className="chat-av chat-av-ai" style={{ fontSize: 9, fontFamily: 'Rajdhani', fontWeight: 700 }}>KAI</div>
                    <div className="bubble-ai" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                      {[0, 0.2, 0.4].map((d, i) => (
                        <div key={i} className="dot-bounce" style={{
                          width: 7, height: 7, borderRadius: '50%',
                          background: 'rgba(0,212,255,0.60)', animationDelay: `${d}s`,
                        }} />
                      ))}
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>
            </div>

            {/* Input bar */}
            <div className="sci-card" style={{ margin: '10px 0 12px', padding: '12px 16px', flexShrink: 0 }}>
              <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                  placeholder="Type your response here..."
                  disabled={isLoading}
                  style={{
                    flex: 1, background: 'rgba(2,7,24,0.9)', border: '1px solid rgba(0,212,255,0.14)',
                    borderRadius: 10, padding: '10px 16px', color: 'var(--text-hi)',
                    fontFamily: 'Exo 2', fontSize: 13, outline: 'none',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => { e.target.style.borderColor = 'var(--cyan)'; e.target.style.boxShadow = '0 0 16px rgba(0,212,255,0.10)'; }}
                  onBlur={e => { e.target.style.borderColor = 'rgba(0,212,255,0.14)'; e.target.style.boxShadow = 'none'; }}
                />
                <span style={{ fontSize: 11, color: 'var(--text-lo)', fontFamily: 'Rajdhani', flexShrink: 0 }}>
                  {input.length}/2500
                </span>
                <button type="submit" disabled={!input.trim() || isLoading} className="btn-cyan" style={{ padding: '10px 16px', borderRadius: 10, flexShrink: 0 }}>
                  <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                  </svg>
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
