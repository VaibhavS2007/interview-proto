import React, { useEffect, useState, useRef } from 'react';
import { useVoiceInterview } from '../hooks/useVoiceInterview';
import { addSession, generateId } from '../utils/storage';

// ── Waveform ───────────────────────────────────────────────────────────────
function Waveform({ active }) {
  const bars = [16,28,44,56,44,60,44,56,44,28,44,56,44,28,16];
  return (
    <div className="waveform">
      {bars.map((h, i) => (
        <div key={i} className="wbar" style={{
          height: active ? h : 6,
          animation: active ? `wave-bar ${0.6+(i%5)*0.12}s ease-in-out infinite alternate` : 'none',
          animationDelay: `${i*40}ms`,
          transition: 'height 0.25s ease',
        }}/>
      ))}
    </div>
  );
}

// ── Voice Orb ──────────────────────────────────────────────────────────────
function VoiceOrb({ isListening, isSpeaking, isProcessing, isMuted, onClick, disabled }) {
  const active = isListening || isSpeaking;
  const bg = isListening
    ? 'radial-gradient(circle at 38% 32%, rgba(255,40,80,0.30) 0%, rgba(147,51,234,0.44) 45%, rgba(4,8,36,0.92) 78%)'
    : isMuted
    ? 'radial-gradient(circle at 38% 32%, rgba(80,80,100,0.30) 0%, rgba(60,60,80,0.44) 45%, rgba(4,8,36,0.92) 78%)'
    : 'radial-gradient(circle at 38% 32%, rgba(0,212,255,0.30) 0%, rgba(147,51,234,0.44) 45%, rgba(4,8,36,0.92) 78%)';
  const borderColor = isListening ? 'rgba(255,40,80,0.45)' : isMuted ? 'rgba(255,255,255,0.10)' : 'rgba(0,212,255,0.30)';

  return (
    <div onClick={disabled ? undefined : onClick}
      style={{ position: 'relative', width: 240, height: 240, cursor: disabled ? 'default' : 'pointer', flexShrink: 0 }}>
      {/* Pulsing rings when active */}
      {active && !isMuted && (
        <>
          <div style={{ position: 'absolute', inset: -12, borderRadius: '50%', border: `1px solid ${isListening ? 'rgba(255,40,80,0.30)' : 'rgba(0,212,255,0.25)'}`, animation: 'vorb-expand 2s ease-out infinite' }} />
          <div style={{ position: 'absolute', inset: -12, borderRadius: '50%', border: `1px solid ${isListening ? 'rgba(255,40,80,0.20)' : 'rgba(0,212,255,0.15)'}`, animation: 'vorb-expand 2s ease-out infinite', animationDelay: '0.8s' }} />
        </>
      )}
      {/* Core sphere */}
      <div className="vorb-sphere" style={{ background: bg, border: `1px solid ${borderColor}`, width: '100%', height: '100%', borderRadius: '50%' }}>
        {isMuted ? (
          <svg width="32" height="32" fill="none" stroke="rgba(255,255,255,0.30)" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
            <line x1="4" y1="4" x2="20" y2="20" stroke="rgba(255,80,80,0.60)" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        ) : isProcessing ? (
          <div style={{ display: 'flex', gap: 6 }}>
            {[0,0.18,0.36].map((d,i) => (
              <div key={i} className="dot-bounce" style={{ width:9,height:9,borderRadius:'50%',background:'rgba(0,212,255,0.70)',animationDelay:`${d}s` }}/>
            ))}
          </div>
        ) : isListening ? (
          <div style={{ width:34,height:34,borderRadius:8,background:'rgba(255,40,80,0.88)',boxShadow:'0 0 20px rgba(255,40,80,0.65)' }} />
        ) : (
          <Waveform active={isSpeaking} />
        )}
      </div>
    </div>
  );
}

// ── Feedback Card ──────────────────────────────────────────────────────────
function VoiceFeedback({ feedback }) {
  const [open, setOpen] = useState(true);
  if (!feedback) return null;
  const s = feedback.score;
  const sc = s >= 8 ? '#00ff99' : s >= 5 ? '#ffa726' : '#ff3366';
  return (
    <div className="feedback-card" style={{ width:'100%' }}>
      <button onClick={() => setOpen(o => !o)}
        style={{ width:'100%',display:'flex',alignItems:'center',justifyContent:'space-between',padding:'12px 18px',background:'none',border:'none',cursor:'pointer' }}>
        <span style={{ color:'#ffa726',fontSize:11,fontFamily:'Rajdhani',fontWeight:700,letterSpacing:'0.08em' }}>✦ ANALYSIS</span>
        <span style={{ fontFamily:'Rajdhani',fontWeight:700,fontSize:14,color:sc,background:'rgba(0,0,0,0.30)',padding:'2px 10px',borderRadius:6 }}>
          {s} <span style={{ color:'rgba(255,255,255,0.25)',fontWeight:400,fontSize:11 }}>/10</span>
        </span>
      </button>
      {open && (
        <div style={{ padding:'0 18px 16px',borderTop:'1px solid rgba(255,255,255,0.04)' }}>
          <div style={{ display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:12,marginTop:12,marginBottom:10 }}>
            {[
              { l:'Clarity',   v:feedback.communication_clarity, c:'var(--cyan)' },
              { l:'Depth',     v:feedback.technical_depth,       c:'var(--amber)' },
              { l:'Relevance', v:feedback.relevance,             c:'rgba(255,255,255,0.50)' },
            ].map(({l,v,c}) => (
              <div key={l}>
                <div style={{ display:'flex',justifyContent:'space-between',marginBottom:4 }}>
                  <span className="lbl" style={{ fontSize:9 }}>{l}</span>
                  <span style={{ fontSize:11,color:'var(--text-mid)',fontFamily:'Rajdhani',fontWeight:600 }}>{v?.toFixed?v.toFixed(1):v}</span>
                </div>
                <div className="mbar-track"><div className="mbar-fill" style={{ width:`${((v||0)/10)*100}%`,background:c }}/></div>
              </div>
            ))}
          </div>
          {feedback.what_was_good && <p style={{ fontSize:12,color:'rgba(255,255,255,0.50)',lineHeight:1.65,marginBottom:4 }}>{feedback.what_was_good}</p>}
          {feedback.what_to_improve && <p style={{ fontSize:12,color:'rgba(255,255,255,0.32)',lineHeight:1.65 }}>{feedback.what_to_improve}</p>}
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// MAIN VoiceUI
// ══════════════════════════════════════════════════════════════════════
export function VoiceUI({ role, company }) {
  const {
    isReady, isListening, isSpeaking, isProcessing,
    transcript, currentQuestion, questionCount, lastFeedback, error,
    startInterview, startListening, stopListening,
  } = useVoiceInterview(role, company);

  // ── Mute state ────────────────────────────────────────────────────
  const [isMuted, setIsMuted] = useState(false);
  const [showVolume, setShowVolume] = useState(false);
  const [volume, setVolume] = useState(80);
  const volumeRef = useRef(80);

  // Apply volume to speechSynthesis when it changes
  const handleVolumeChange = (newVol) => {
    setVolume(newVol);
    volumeRef.current = newVol / 100;
    // Store globally for voice hook to pick up
    window.__mockAiVolume = newVol / 100;
    // If currently speaking, cancel and we can't easily resume, but at least update future utterances
    if (newVol === 0 && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
  };

  const handleMuteToggle = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (next) {
      // Muting: stop listening if active, cancel any speech
      if (isListening) stopListening();
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      window.__mockAiMuted = true;
    } else {
      window.__mockAiMuted = false;
    }
  };

  // Handle orb click
  const handleOrbClick = () => {
    if (!isReady || isSpeaking || isProcessing || isMuted) return;
    isListening ? stopListening() : startListening();
  };

  // ── Sessions ──────────────────────────────────────────────────────
  const scoresRef = useRef([]);
  useEffect(() => {
    if (lastFeedback?.score) scoresRef.current.push(lastFeedback.score);
  }, [lastFeedback]);

  useEffect(() => {
    startInterview();
    window.__mockAiVolume = volumeRef.current;
    return () => {
      const scores = scoresRef.current;
      if (scores.length > 0) {
        const avg = scores.reduce((a,b)=>a+b,0)/scores.length;
        addSession({ id:generateId(), role, company, mode:'voice', date:new Date().toISOString(), overallScore:+avg.toFixed(1), answers:[] });
      }
    };
  }, []); // eslint-disable-line

  // ── Status ────────────────────────────────────────────────────────
  const statusText = () => {
    if (isMuted)          return 'MUTED — CLICK TO UNMUTE';
    if (!isReady && !error) return 'INITIALISING...';
    if (isProcessing)      return 'PROCESSING...';
    if (isSpeaking)        return 'AI SPEAKING';
    if (isListening)       return 'RECORDING — TAP TO STOP';
    return 'TAP ORB TO RESPOND';
  };
  const statusColor = isMuted ? 'rgba(255,255,255,0.25)' : isListening ? '#ff5577' : isSpeaking ? 'var(--cyan)' : isProcessing ? '#ffa726' : 'var(--text-lo)';

  return (
    <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:14,maxWidth:540,margin:'0 auto',width:'100%',padding:'14px 20px 24px' }}>

      {/* Header */}
      <div className="sci-card" style={{ width:'100%',padding:'14px 18px' }}>
        <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <div style={{ display:'flex',alignItems:'center',gap:12 }}>
            <div style={{ width:42,height:42,borderRadius:'50%',background:'linear-gradient(135deg,rgba(0,212,255,0.28),rgba(147,51,234,0.28))',border:'2px solid rgba(0,212,255,0.40)',display:'flex',alignItems:'center',justifyContent:'center',boxShadow:'0 0 16px rgba(0,212,255,0.25)' }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
                <circle cx="12" cy="8" r="4" stroke="var(--cyan)" strokeWidth="1.5" fill="none"/>
                <path d="M20 21a8 8 0 10-16 0" stroke="var(--cyan)" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
              </svg>
            </div>
            <div>
              <div style={{ fontFamily:'Rajdhani',fontWeight:700,fontSize:16,color:'var(--text-hi)' }}>AI Interviewer</div>
              <div style={{ fontSize:11,fontFamily:'Rajdhani',fontWeight:600 }}>
                <span style={{ color:'var(--text-lo)' }}>KAI · {role||'Session'} · </span>
                <span style={{ color:'var(--green)' }}>Active</span>
              </div>
            </div>
          </div>
          <div style={{ display:'flex',gap:6 }}>
            {/* Mute button */}
            <button onClick={handleMuteToggle}
              title={isMuted ? 'Unmute' : 'Mute'}
              style={{ width:36,height:36,borderRadius:'50%',border:`1px solid ${isMuted ? 'rgba(255,80,80,0.40)' : 'rgba(0,212,255,0.18)'}`,background:isMuted?'rgba(255,80,80,0.10)':'rgba(0,212,255,0.06)',color:isMuted?'#ff5577':'var(--text-mid)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.2s',boxShadow:isMuted?'0 0 14px rgba(255,80,80,0.25)':'none' }}
              onMouseEnter={e=>{ e.currentTarget.style.borderColor=isMuted?'rgba(255,80,80,0.65)':'rgba(0,212,255,0.45)'; }}
              onMouseLeave={e=>{ e.currentTarget.style.borderColor=isMuted?'rgba(255,80,80,0.40)':'rgba(0,212,255,0.18)'; }}>
              <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMuted ? (
                  <>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                    <line x1="3" y1="3" x2="21" y2="21" strokeLinecap="round" strokeWidth={2}/>
                  </>
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                )}
              </svg>
            </button>
            {/* Volume button */}
            <div style={{ position:'relative' }}>
              <button onClick={() => setShowVolume(v => !v)}
                title="Adjust volume"
                style={{ width:36,height:36,borderRadius:'50%',border:`1px solid ${showVolume?'rgba(0,212,255,0.45)':'rgba(0,212,255,0.18)'}`,background:showVolume?'rgba(0,212,255,0.14)':'rgba(0,212,255,0.06)',color:'var(--text-mid)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.2s' }}
                onMouseEnter={e=>{ e.currentTarget.style.borderColor='rgba(0,212,255,0.45)'; }}
                onMouseLeave={e=>{ if(!showVolume) e.currentTarget.style.borderColor='rgba(0,212,255,0.18)'; }}>
                <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {volume === 0 ? (
                    <>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/>
                      <line x1="17" y1="9" x2="23" y2="15" strokeLinecap="round" strokeWidth={2}/>
                      <line x1="23" y1="9" x2="17" y2="15" strokeLinecap="round" strokeWidth={2}/>
                    </>
                  ) : (
                    <>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M12 6v12m-3-3a5 5 0 000-6"/>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/>
                    </>
                  )}
                </svg>
              </button>

              {/* Volume popup */}
              {showVolume && (
                <div style={{ position:'absolute',top:'calc(100% + 10px)',right:0,zIndex:20,background:'rgba(8,14,40,0.96)',border:'1px solid rgba(0,212,255,0.22)',borderRadius:12,padding:'14px 16px',width:180,boxShadow:'0 16px 40px rgba(0,0,0,0.60)' }}>
                  <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:10 }}>
                    <span style={{ fontFamily:'Rajdhani',fontSize:11,fontWeight:700,letterSpacing:'0.10em',color:'var(--text-mid)' }}>VOLUME</span>
                    <span style={{ fontFamily:'Rajdhani',fontSize:13,fontWeight:700,color:'var(--cyan)' }}>{volume}%</span>
                  </div>
                  <input type="range" min="0" max="100" value={volume}
                    onChange={e => handleVolumeChange(Number(e.target.value))}
                    style={{ width:'100%',appearance:'none',WebkitAppearance:'none',height:4,borderRadius:2,background:`linear-gradient(to right, var(--cyan) ${volume}%, rgba(255,255,255,0.08) ${volume}%)`,outline:'none',cursor:'pointer' }}
                  />
                  <div style={{ display:'flex',justifyContent:'space-between',marginTop:8 }}>
                    {[0,25,50,75,100].map(v => (
                      <button key={v} onClick={() => handleVolumeChange(v)}
                        style={{ fontSize:10,color:volume===v?'var(--cyan)':'rgba(255,255,255,0.25)',background:'none',border:'none',cursor:'pointer',fontFamily:'Rajdhani',fontWeight:700,padding:'2px 4px' }}>
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div style={{ width:'100%',background:'rgba(255,40,80,0.08)',border:'1px solid rgba(255,40,80,0.22)',borderRadius:12,padding:'12px 16px',color:'#ff5577',fontSize:13,fontFamily:'Rajdhani',textAlign:'center' }}>
          {error}
        </div>
      )}

      {/* Current question */}
      <div className="sci-sub-card" style={{ width:'100%',minHeight:68,display:'flex',alignItems:'center',justifyContent:'center' }}>
        {!isReady && !error ? (
          <div style={{ display:'flex',gap:5 }}>
            {[0,0.18,0.36].map((d,i) => <div key={i} className="dot-bounce" style={{ width:8,height:8,borderRadius:'50%',background:'rgba(0,212,255,0.55)',animationDelay:`${d}s` }}/>)}
          </div>
        ) : (
          <p style={{ color:'rgba(255,255,255,0.88)',fontSize:14,lineHeight:1.65,textAlign:'center',fontFamily:'Exo 2' }}>
            {currentQuestion}
          </p>
        )}
      </div>

      {/* Orb */}
      <VoiceOrb
        isListening={isListening} isSpeaking={isSpeaking}
        isProcessing={isProcessing} isMuted={isMuted}
        onClick={handleOrbClick}
        disabled={!isReady || isSpeaking || isProcessing}
      />

      {/* Status label */}
      <div style={{ fontFamily:'Rajdhani',fontWeight:700,fontSize:11,letterSpacing:'0.18em',color:statusColor,transition:'color 0.3s',textTransform:'uppercase' }}>
        {statusText()}
      </div>

      {/* Controls row */}
      <div style={{ display:'flex',alignItems:'center',justifyContent:'space-between',width:'100%',gap:12 }}>
        {/* Mute + Volume labels */}
        <div style={{ display:'flex',gap:16 }}>
          <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:5 }}>
            <button onClick={handleMuteToggle}
              style={{ width:42,height:42,borderRadius:'50%',border:`1px solid ${isMuted?'rgba(255,80,80,0.40)':'rgba(0,212,255,0.18)'}`,background:isMuted?'rgba(255,80,80,0.10)':'rgba(255,255,255,0.04)',color:isMuted?'#ff5577':'var(--text-mid)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.2s',boxShadow:isMuted?'0 0 14px rgba(255,80,80,0.25)':'none' }}>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/>
                {isMuted && <line x1="3" y1="3" x2="21" y2="21" strokeLinecap="round" strokeWidth={2}/>}
              </svg>
            </button>
            <span className="lbl" style={{ fontSize:9 }}>MUTE</span>
          </div>
          <div style={{ display:'flex',flexDirection:'column',alignItems:'center',gap:5 }}>
            <button onClick={() => setShowVolume(v => !v)}
              style={{ width:42,height:42,borderRadius:'50%',border:`1px solid ${showVolume?'rgba(0,212,255,0.45)':'rgba(0,212,255,0.18)'}`,background:showVolume?'rgba(0,212,255,0.14)':'rgba(255,255,255,0.04)',color:'var(--text-mid)',cursor:'pointer',display:'flex',alignItems:'center',justifyContent:'center',transition:'all 0.2s' }}>
              <svg width="16" height="16" fill="none" stroke={volume===0?'rgba(255,255,255,0.28)':'currentColor'} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"/>
              </svg>
            </button>
            <span className="lbl" style={{ fontSize:9 }}>VOLUME</span>
          </div>
        </div>

        {/* End Session */}
        <button className="btn-end" style={{ fontSize:13,padding:'9px 22px' }}>
          <span style={{ display:'inline-block',width:6,height:6,borderRadius:'50%',background:'var(--red)',marginRight:6,animation:'node-pulse 1.4s ease-in-out infinite' }}/>
          END SESSION
        </button>

        {/* Indicators */}
        <div style={{ display:'flex',flexDirection:'column',gap:7 }}>
          <div className="indicator">
            <div className="indicator-dot" style={{ background:isSpeaking&&!isMuted?'var(--cyan)':'rgba(0,212,255,0.18)',boxShadow:isSpeaking&&!isMuted?'0 0 6px var(--cyan-glow)':'none' }}/>
            <span>AI Speaking</span>
          </div>
          <div className="indicator">
            <div className="indicator-dot" style={{ background:isListening&&!isMuted?'var(--purple-soft)':'rgba(147,51,234,0.18)',boxShadow:isListening&&!isMuted?'0 0 6px var(--purple-glow)':'none' }}/>
            <span>User Active</span>
          </div>
        </div>
      </div>

      {/* Transcripts */}
      <div style={{ width:'100%',display:'flex',flexDirection:'column',gap:10 }}>
        <div className="transcript-box">
          <div className="transcript-lbl">AI Question</div>
          <p className="transcript-text" style={{ fontStyle:'italic',color:'rgba(255,255,255,0.72)' }}>
            {currentQuestion ? `"${currentQuestion}"` : 'Waiting for AI question...'}
            {isSpeaking&&!isMuted&&<span className="blink" style={{ color:'var(--cyan)',marginLeft:2 }}>|</span>}
          </p>
        </div>
        <div className="transcript-box">
          <div className="transcript-lbl">Your Response</div>
          <p className="transcript-text" style={{ color:'rgba(255,255,255,0.55)' }}>
            {transcript ? `"${transcript}"` : isMuted ? '🔇 Microphone muted' : isListening ? 'Listening...' : 'Tap the orb to speak.'}
            {isListening&&transcript&&<span className="blink" style={{ color:'var(--purple-soft)',marginLeft:2 }}>|</span>}
          </p>
        </div>
      </div>

      <VoiceFeedback feedback={lastFeedback} />

      {questionCount > 0 && (
        <p className="lbl" style={{ fontSize:9,color:'var(--text-lo)',textAlign:'center' }}>
          Question {questionCount} of 8 · Tap orb to answer · Tap again to stop
        </p>
      )}
    </div>
  );
}
