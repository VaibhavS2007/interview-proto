import React, { useEffect, useState } from 'react';
import { useVoiceInterview } from '../hooks/useVoiceInterview';

// ── Animated Orb ──────────────────────────────────────────────────────────────
function Orb({ isListening, isSpeaking, isProcessing, onClick, disabled }) {
  const color = isListening ? 'border-red-500/70' : 'border-indigo-500/60';
  const glow  = isListening ? 'shadow-red-500/20' : 'shadow-indigo-500/20';
  const bg    = isListening ? 'bg-red-600/15' : 'bg-indigo-600/15';

  return (
    <div className="relative flex items-center justify-center w-44 h-44 cursor-pointer select-none" onClick={disabled ? undefined : onClick}>
      {/* Outer pulse rings */}
      {(isSpeaking || isListening) && <>
        <div className={`absolute w-44 h-44 rounded-full border ${color} animate-ping opacity-20`} />
        <div className={`absolute w-36 h-36 rounded-full border ${color} animate-ping opacity-30`} style={{ animationDelay: '0.4s' }} />
      </>}
      {/* Idle soft pulse */}
      {!isSpeaking && !isListening && !isProcessing && (
        <div className="absolute w-44 h-44 rounded-full border border-indigo-500/20 animate-pulse opacity-40" />
      )}
      {/* Main orb */}
      <div className={`relative w-28 h-28 rounded-full ${bg} border-2 ${color} flex items-center justify-center shadow-2xl ${glow} transition-all duration-500`}>
        {isListening ? (
          // Stop square
          <svg className="w-10 h-10 text-red-400" fill="currentColor" viewBox="0 0 24 24">
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : isSpeaking ? (
          // Sound wave bars (AI speaking)
          <div className="flex items-center gap-1">
            {[12, 20, 28, 20, 12].map((h, i) => (
              <div key={i} className="w-1.5 bg-indigo-400 rounded-full animate-pulse"
                style={{ height: `${h}px`, animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        ) : isProcessing ? (
          // Dots loading
          <div className="flex items-center gap-1.5">
            {[0, 0.2, 0.4].map((d, i) => (
              <div key={i} className="w-2 h-2 bg-indigo-400/60 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
            ))}
          </div>
        ) : (
          // Idle mic icon
          <svg className="w-10 h-10 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
        )}
      </div>
    </div>
  );
}

// ── Waveform bars ─────────────────────────────────────────────────────────────
function Waveform({ active, color = 'indigo' }) {
  const heights = [4, 8, 14, 20, 28, 20, 28, 20, 14, 8, 14, 20, 28, 14, 8, 4];
  const barColor = color === 'red' ? 'bg-red-400' : 'bg-indigo-400';
  return (
    <div className="flex items-center justify-center gap-1 h-10">
      {heights.map((h, i) => (
        <div key={i}
          className={`w-1 rounded-full transition-all duration-300 ${active ? `${barColor} animate-pulse` : 'bg-white/10'}`}
          style={{
            height: active ? `${h}px` : '4px',
            animationDelay: active ? `${i * 60}ms` : '0ms',
          }}
        />
      ))}
    </div>
  );
}

// ── Feedback Card (voice version) ─────────────────────────────────────────────
function VoiceFeedbackCard({ feedback }) {
  const [open, setOpen] = useState(true);
  if (!feedback) return null;
  const scoreColor = feedback.score >= 8 ? '#4ade80' : feedback.score >= 5 ? '#fb923c' : '#f87171';
  const bars = [
    { label: 'Clarity',   val: feedback.communication_clarity, color: 'bg-white/60' },
    { label: 'Depth',     val: feedback.technical_depth,        color: 'bg-amber-400' },
    { label: 'Relevance', val: feedback.relevance,              color: 'bg-white/60' },
  ];
  return (
    <div className="w-full bg-[#13151e] rounded-xl border-l-2 border-amber-500/50 overflow-hidden">
      <button onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/[0.03] transition-colors">
        <span className="text-amber-400 text-xs font-semibold flex items-center gap-1.5">
          <span>✦</span> Analysis Complete
        </span>
        <span className="bg-black/30 px-2.5 py-0.5 rounded-md text-sm font-bold" style={{ color: scoreColor }}>
          Score <span style={{ color: scoreColor }}>{feedback.score}</span>
          <span className="text-white/25 font-normal text-xs"> / 10</span>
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
          {feedback.what_to_improve && (
            <p className="text-white/35 text-xs leading-relaxed">{feedback.what_to_improve}</p>
          )}
        </div>
      )}
    </div>
  );
}

// ── VoiceUI Main ──────────────────────────────────────────────────────────────
export function VoiceUI({ role, company }) {
  const {
    isReady, isListening, isSpeaking, isProcessing,
    transcript, currentQuestion, questionCount,
    lastFeedback, error,
    startInterview, startListening, stopListening,
  } = useVoiceInterview(role, company);

  useEffect(() => { startInterview(); }, []); // eslint-disable-line

  const handleOrbClick = () => {
    if (!isReady || isSpeaking || isProcessing) return;
    isListening ? stopListening() : startListening();
  };

  const statusLabel = () => {
    if (!isReady && !error) return 'Connecting...';
    if (isProcessing) return 'Getting next question...';
    if (isSpeaking) return 'AI is speaking';
    if (isListening) return 'Listening — tap to stop';
    return 'Tap orb to answer';
  };

  return (
    <div className="flex flex-col items-center justify-start min-h-full px-4 py-6 gap-5 max-w-2xl mx-auto w-full">

      {/* Question card */}
      <div className="w-full">
        {questionCount > 0 && (
          <div className="flex items-center gap-2 mb-2 justify-center">
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-400/60">AI Question {questionCount}</span>
          </div>
        )}
        <div className="w-full bg-[#1A1D26] rounded-xl border border-white/[0.06] px-5 py-4 min-h-[80px] flex items-center justify-center">
          {!isReady && !error ? (
            <div className="flex items-center gap-2">
              {[0, 0.15, 0.3].map((d, i) => (
                <div key={i} className="w-2 h-2 bg-indigo-500/50 rounded-full animate-bounce" style={{ animationDelay: `${d}s` }} />
              ))}
            </div>
          ) : (
            <p className="text-white/90 text-sm leading-relaxed text-center">{currentQuestion}</p>
          )}
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="w-full bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-xs font-medium text-center">
          {error}
        </div>
      )}

      {/* Orb + waveform */}
      <div className="flex flex-col items-center gap-4">
        <Orb
          isListening={isListening}
          isSpeaking={isSpeaking}
          isProcessing={isProcessing}
          onClick={handleOrbClick}
          disabled={!isReady || isSpeaking || isProcessing}
        />
        <Waveform active={isSpeaking || isListening} color={isListening ? 'red' : 'indigo'} />
        <p className={`text-xs font-medium transition-colors ${
          isListening ? 'text-red-400' : isSpeaking ? 'text-indigo-400' : isProcessing ? 'text-amber-400/80' : 'text-white/30'
        }`}>{statusLabel()}</p>
      </div>

      {/* Transcript */}
      <div className="w-full bg-[#1A1D26] rounded-xl border border-white/[0.06] px-5 py-4 min-h-[72px] flex items-start gap-3">
        <svg className="w-3.5 h-3.5 text-white/20 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
        {transcript ? (
          <p className="text-white/70 text-sm italic leading-relaxed">
            "{transcript}<span className="animate-pulse">|</span>"
          </p>
        ) : (
          <p className="text-white/20 text-sm">
            {isListening ? 'Listening for your answer...' : 'Your transcript will appear here'}
          </p>
        )}
      </div>

      {/* Feedback */}
      <VoiceFeedbackCard feedback={lastFeedback} />

      <p className="text-[11px] text-white/20 text-center">
        Tap orb to speak → tap again to stop → AI responds
      </p>
    </div>
  );
}
