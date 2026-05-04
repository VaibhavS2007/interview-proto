import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useInterview } from '../hooks/useInterview';
import { VoiceUI } from '../components/VoiceUI';

// ── Typewriter ────────────────────────────────────────────────────────────────
const Typewriter = ({ text, onTick }) => {
  const [displayed, setDisplayed] = useState('');
  const onTickRef = useRef(onTick);
  useEffect(() => { onTickRef.current = onTick; });
  useEffect(() => {
    let i = 0;
    setDisplayed('');
    const iv = setInterval(() => {
      if (i < text.length) { setDisplayed(p => p + text.charAt(i)); onTickRef.current?.(); i++; }
      else clearInterval(iv);
    }, 18);
    return () => clearInterval(iv);
  }, [text]);
  return <span>{displayed}</span>;
};

// ── AI Avatar ─────────────────────────────────────────────────────────────────
const AIAvatar = () => (
  <div className="w-8 h-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 mt-1">
    <svg className="w-4 h-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
      <rect x="7" y="8" width="10" height="8" rx="2" stroke="currentColor" strokeWidth="1.5" fill="none"/>
      <circle cx="10" cy="12" r="1" fill="currentColor"/>
      <circle cx="14" cy="12" r="1" fill="currentColor"/>
      <path d="M12 8V6" strokeLinecap="round"/>
      <circle cx="12" cy="5" r="1" fill="currentColor"/>
      <path d="M7 13H5M19 13h-2" strokeLinecap="round"/>
    </svg>
  </div>
);

// ── Feedback Card ─────────────────────────────────────────────────────────────
const FeedbackCard = ({ feedback, onRetry }) => {
  const [open, setOpen] = useState(true);
  if (!feedback) return null;
  const scoreColor = feedback.score >= 8 ? '#4ade80' : feedback.score >= 5 ? '#fb923c' : '#f87171';
  const bars = [
    { label: 'Clarity', val: feedback.communication_clarity, color: 'bg-white/60' },
    { label: 'Depth',   val: feedback.technical_depth,       color: 'bg-amber-400' },
    { label: 'Relevance', val: feedback.relevance,           color: 'bg-white/60' },
  ];
  return (
    <div className="bg-[#13151e] rounded-xl border-l-2 border-amber-500/50 overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.03] transition-colors">
        <span className="text-amber-400 text-xs font-semibold flex items-center gap-1.5">
          <span>✦</span> Analysis Complete
        </span>
        <span className="bg-black/30 px-2.5 py-0.5 rounded-md text-sm font-bold" style={{ color: scoreColor }}>
          {feedback.score} <span className="text-white/25 font-normal text-xs">/ 10</span>
        </span>
      </button>
      {open && (
        <div className="px-4 pb-4 space-y-3 border-t border-white/[0.04]">
          <div className="grid grid-cols-3 gap-3 pt-3">
            {bars.map(({ label, val, color }) => (
              <div key={label}>
                <div className="flex justify-between mb-1">
                  <span className="text-[10px] text-white/35 uppercase tracking-wide">{label}</span>
                  <span className="text-[11px] text-white/60 font-medium">{val?.toFixed ? val.toFixed(1) : val}</span>
                </div>
                <div className="h-1 bg-white/[0.06] rounded-full overflow-hidden">
                  <div className={`h-full ${color} rounded-full`} style={{ width: `${((val || 0) / 10) * 100}%`, transition: 'width 1s ease' }} />
                </div>
              </div>
            ))}
          </div>
          <p className="text-white/50 text-xs leading-relaxed">{feedback.what_was_good}</p>
          <p className="text-white/40 text-xs leading-relaxed">{feedback.what_to_improve}</p>
          {onRetry && (
            <button onClick={onRetry} className="text-[11px] text-indigo-400 hover:text-indigo-300 transition-colors">
              Try again with a better answer →
            </button>
          )}
        </div>
      )}
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
export default function Interview() {
  const location = useLocation();
  const navigate = useNavigate();
  const { role, company } = location.state || {};

  const [mode, setMode] = useState('text');
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);
  const hasStarted = useRef(false);

  const { conversationHistory, isLoading, sendAnswer, retryAnswer, category, questionCount } = useInterview(role, company);

  const scrollToBottom = useCallback(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => { scrollToBottom(); }, [conversationHistory, isLoading, scrollToBottom]);

  useEffect(() => {
    if (!role || !company) { navigate('/'); return; }
    if (!hasStarted.current) {
      hasStarted.current = true;
      sendAnswer(null).catch(err => { console.error(err); hasStarted.current = false; });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, company]);

  useEffect(() => {
    if (questionCount >= 8) {
      setTimeout(() => navigate('/report', { state: { messages: conversationHistory, role, company } }), 3000);
    }
  }, [questionCount, conversationHistory, role, company, navigate]);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;
    const val = input;
    setInput('');
    try { await sendAnswer(val); }
    catch { setInput(val); }
  };

  const lastAIId = [...conversationHistory].reverse().find(m => m.role === 'assistant')?.id;

  return (
    <div className="flex flex-col h-screen bg-[#0D0F14] text-white font-sans">

      {/* ── Header ── */}
      <header className="flex-shrink-0 flex items-center justify-between px-6 h-14 border-b border-white/[0.06]">
        <div className="flex items-center gap-3">
          <h1 className="text-white font-semibold text-sm">{role} <span className="text-white/30">@</span> {company}</h1>
          {mode === 'text' && (
            <>
              <span className="text-white/15">|</span>
              <span className="text-white/35 text-xs">Question {Math.min(questionCount, 8)} of 8</span>
              {category && (
                <span className="bg-indigo-500/15 text-indigo-400 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border border-indigo-500/20">
                  {category}
                </span>
              )}
            </>
          )}
        </div>

        {/* Tab switcher */}
        <div className="flex bg-white/[0.05] rounded-full p-1 gap-0.5">
          {[
            { id: 'text', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />, label: 'Text' },
            { id: 'voice', icon: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />, label: 'Voice' },
          ].map(t => (
            <button key={t.id} onClick={() => setMode(t.id)}
              className={`flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200
                ${mode === t.id ? 'bg-indigo-600/80 text-white shadow-lg shadow-indigo-900/50' : 'text-white/40 hover:text-white/60'}`}>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">{t.icon}</svg>
              {t.label}
            </button>
          ))}
        </div>

        <button onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-1.5 rounded-lg border border-red-500/30 text-red-400 text-xs font-medium hover:bg-red-500/10 transition-colors">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
          End Interview
        </button>
      </header>

      {/* ── Content ── */}
      {mode === 'voice' ? (
        <div className="flex-1 overflow-y-auto">
          <VoiceUI role={role} company={company} />
        </div>
      ) : (
        <>
          {/* Chat area */}
          <main className="flex-1 overflow-y-auto px-4 py-6">
            <div className="max-w-3xl mx-auto space-y-5">
              {conversationHistory.map((msg) => {
                const isLastAI = msg.id === lastAIId;

                if (msg.role === 'assistant') return (
                  <div key={msg.id} className="flex items-start gap-3">
                    <AIAvatar />
                    <div className="flex flex-col gap-2 max-w-[78%]">
                      {msg.category && (
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] text-white/30 font-bold uppercase tracking-widest">Question {msg.questionNumber}</span>
                          <span className="text-[10px] text-indigo-400/70 uppercase tracking-wide font-medium">{msg.category}</span>
                        </div>
                      )}
                      <div className="bg-[#1A1D26] rounded-2xl rounded-tl-sm px-4 py-3">
                        <p className="text-white/90 text-sm leading-relaxed">
                          {isLastAI && isLoading === false
                            ? <Typewriter text={msg.content} onTick={scrollToBottom} />
                            : msg.content}
                        </p>
                      </div>
                    </div>
                  </div>
                );

                if (msg.role === 'user') return (
                  <div key={msg.id} className="flex flex-col items-end gap-2">
                    <div className="bg-indigo-600 rounded-2xl rounded-tr-sm px-4 py-3 max-w-[78%]">
                      <p className="text-white text-sm leading-relaxed">{msg.content}</p>
                    </div>
                    {msg.feedback && <div className="w-full max-w-[78%]"><FeedbackCard feedback={msg.feedback} onRetry={retryAnswer} /></div>}
                  </div>
                );

                return null;
              })}

              {/* Loading indicator */}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <AIAvatar />
                  <div className="bg-[#1A1D26] rounded-2xl rounded-tl-sm px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      {[0, 0.2, 0.4].map((d, i) => (
                        <div key={i} className="w-1.5 h-1.5 bg-indigo-400/60 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>
          </main>

          {/* ── Input bar ── */}
          <footer className="flex-shrink-0 border-t border-white/[0.06] bg-[#0D0F14] px-4 py-3">
            <form onSubmit={handleSubmit} className="max-w-3xl mx-auto flex items-end gap-3">
              <div className="flex-1 bg-[#1A1D26] rounded-xl px-4 py-3 flex items-end gap-3 border border-white/[0.06] focus-within:border-indigo-500/30 transition-colors">
                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
                  placeholder={`Type your response to Question ${Math.min(questionCount, 8)}...`}
                  rows={1}
                  disabled={isLoading}
                  className="flex-1 bg-transparent text-white text-sm placeholder-white/20 resize-none outline-none leading-relaxed max-h-32"
                  style={{ minHeight: '22px' }}
                />
                <span className="text-white/20 text-xs flex-shrink-0 pb-0.5">{input.length} / 2500</span>
              </div>
              <button type="submit" disabled={!input.trim() || isLoading}
                className="w-10 h-10 bg-indigo-600 hover:bg-indigo-500 disabled:bg-white/10 disabled:cursor-not-allowed rounded-xl flex items-center justify-center transition-colors flex-shrink-0">
                <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7l7 7-7 7" />
                </svg>
              </button>
            </form>
          </footer>
        </>
      )}
    </div>
  );
}
