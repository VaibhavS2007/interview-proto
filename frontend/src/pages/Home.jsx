import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PerformanceDashboard } from '../components/PerformanceDashboard';

// ══════════════════════════════════════════════════════════════════════
// KAI ORB — Pure CSS + SVG animated orb, no image dependency
// ══════════════════════════════════════════════════════════════════════
function KaiOrb({ size = 260 }) {
  const R = size / 2;

  const particles = useMemo(() => Array.from({ length: 18 }, (_, i) => {
    const angle = (i / 18) * Math.PI * 2;
    const r = R * (0.52 + (i % 4) * 0.07);
    return {
      x: R + Math.cos(angle) * r,
      y: R + Math.sin(angle) * r * 0.35,
      sz: [4, 2.8, 2.2][i % 3],
      cyan: i % 2 === 0,
      delay: i * 0.16,
      dur: 2.2 + (i % 5) * 0.38,
    };
  }), [R]);

  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      {/* Halo glow */}
      <div style={{
        position: 'absolute', inset: -28, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,212,255,0.11) 0%, rgba(147,51,234,0.08) 40%, transparent 68%)',
        filter: 'blur(18px)', animation: 'orb-breathe 4s ease-in-out infinite',
      }} />

      {/* SVG: orbital rings + particles */}
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
        style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
        <defs>
          <filter id="gc2">
            <feGaussianBlur stdDeviation="2.8" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
          <filter id="gp2">
            <feGaussianBlur stdDeviation="2.8" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* Ring 1 – cyan, spinning */}
        <g filter="url(#gc2)">
          <ellipse cx={R} cy={R} rx={R * 0.88} ry={R * 0.27} fill="none" stroke="rgba(0,212,255,0.65)" strokeWidth="1.6">
            <animateTransform attributeName="transform" type="rotate"
              from={`0 ${R} ${R}`} to={`360 ${R} ${R}`} dur="6s" repeatCount="indefinite"/>
          </ellipse>
        </g>

        {/* Ring 2 – purple, counter-spin */}
        <g transform={`rotate(56,${R},${R})`} filter="url(#gp2)">
          <ellipse cx={R} cy={R} rx={R * 0.92} ry={R * 0.25} fill="none" stroke="rgba(147,51,234,0.60)" strokeWidth="1.6">
            <animateTransform attributeName="transform" type="rotate"
              from={`0 ${R} ${R}`} to={`-360 ${R} ${R}`} dur="9s" repeatCount="indefinite"/>
          </ellipse>
        </g>

        {/* Ring 3 – thin, slow */}
        <g transform={`rotate(115,${R},${R})`} filter="url(#gc2)">
          <ellipse cx={R} cy={R} rx={R * 0.76} ry={R * 0.19} fill="none" stroke="rgba(0,212,255,0.28)" strokeWidth="1">
            <animateTransform attributeName="transform" type="rotate"
              from={`0 ${R} ${R}`} to={`360 ${R} ${R}`} dur="13s" repeatCount="indefinite"/>
          </ellipse>
        </g>

        {/* Particles */}
        {particles.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r={p.sz}
            fill={p.cyan ? 'rgba(0,212,255,0.92)' : 'rgba(147,51,234,0.92)'}
            filter={p.cyan ? 'url(#gc2)' : 'url(#gp2)'}>
            <animate attributeName="opacity" values="0.9;0.22;0.9" dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite"/>
            <animate attributeName="r" values={`${p.sz};${p.sz * 1.55};${p.sz}`} dur={`${p.dur}s`} begin={`${p.delay}s`} repeatCount="indefinite"/>
          </circle>
        ))}
      </svg>

      {/* Core sphere */}
      <div style={{
        position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
        width: size * 0.50, height: size * 0.50, borderRadius: '50%', zIndex: 3, overflow: 'hidden',
        background: 'radial-gradient(circle at 34% 27%, rgba(200,138,255,0.70) 0%, rgba(147,51,234,0.55) 22%, rgba(0,212,255,0.40) 48%, rgba(4,8,36,0.97) 72%)',
        boxShadow: '0 0 42px rgba(0,212,255,0.44), 0 0 84px rgba(147,51,234,0.28), inset 0 0 30px rgba(0,212,255,0.14)',
      }}>
        {/* Highlight */}
        <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 28% 23%, rgba(255,255,255,0.24) 0%, transparent 54%)' }} />
        {/* Grid wireframe */}
        <svg width="100%" height="100%" viewBox="0 0 100 100" style={{ opacity: 0.28 }}>
          <ellipse cx="50" cy="50" rx="47" ry="18" fill="none" stroke="rgba(0,212,255,0.75)" strokeWidth="0.6"/>
          <ellipse cx="50" cy="50" rx="47" ry="32" fill="none" stroke="rgba(0,212,255,0.45)" strokeWidth="0.5"/>
          <ellipse cx="50" cy="50" rx="47" ry="10" fill="none" stroke="rgba(0,212,255,0.28)" strokeWidth="0.4"/>
          <line x1="50" y1="3" x2="50" y2="97" stroke="rgba(0,212,255,0.45)" strokeWidth="0.5"/>
          <line x1="3" y1="50" x2="97" y2="50" stroke="rgba(0,212,255,0.45)" strokeWidth="0.5"/>
          <line x1="15" y1="15" x2="85" y2="85" stroke="rgba(0,212,255,0.18)" strokeWidth="0.4"/>
          <line x1="85" y1="15" x2="15" y2="85" stroke="rgba(0,212,255,0.18)" strokeWidth="0.4"/>
        </svg>
      </div>

      {/* Pulse rings */}
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1px solid rgba(0,212,255,0.20)', animation: 'vorb-expand 2.8s ease-out infinite', zIndex: 0 }} />
      <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '1px solid rgba(147,51,234,0.14)', animation: 'vorb-expand 2.8s ease-out infinite', animationDelay: '1.4s', zIndex: 0 }} />
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// SESSION PROGRESS — Interactive horizontal nodes
// ══════════════════════════════════════════════════════════════════════
const STAGE_LABELS = ['Start', 'Intro', 'Behavioral', 'Technical', 'Case Study', 'Feedback'];

function SessionProgressVisual({ activeIdx = 0 }) {
  const [hovered, setHovered] = useState(null);
  const stages = STAGE_LABELS;

  return (
    <div style={{ width: '100%' }}>
      <div className="lbl-cyan" style={{ textAlign: 'center', marginBottom: 20, fontSize: 10, letterSpacing: '0.22em' }}>
        SESSION PROGRESS
      </div>

      <div style={{ position: 'relative', padding: '4px 6px' }}>
        {/* Base track */}
        <div style={{ position: 'absolute', top: 18, left: 24, right: 24, height: 1, background: 'rgba(255,255,255,0.05)', zIndex: 0 }} />
        {/* Filled track */}
        {activeIdx > 0 && (
          <div style={{
            position: 'absolute', top: 18, left: 24, height: 1, zIndex: 0,
            background: 'linear-gradient(to right, var(--cyan), var(--purple))',
            boxShadow: '0 0 8px rgba(0,212,255,0.5)',
            transition: 'width 0.8s ease',
            width: `${(activeIdx / (stages.length - 1)) * (100)}%`,
          }} />
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative', zIndex: 1 }}>
          {stages.map((stage, i) => {
            const isDone   = i < activeIdx;
            const isActive = i === activeIdx;
            const isHov    = hovered === i;

            return (
              <div key={stage}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 9 }}>

                <div style={{
                  width: 36, height: 36, borderRadius: '50%',
                  border: `2px solid ${isActive ? 'var(--cyan)' : isDone ? 'rgba(0,212,255,0.50)' : 'rgba(255,255,255,0.08)'}`,
                  background: isActive ? 'rgba(0,212,255,0.18)' : isDone ? 'rgba(0,212,255,0.08)' : 'rgba(255,255,255,0.02)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: isActive
                    ? '0 0 24px rgba(0,212,255,0.60), 0 0 48px rgba(0,212,255,0.20)'
                    : isHov ? '0 0 12px rgba(0,212,255,0.22)' : 'none',
                  animation: isActive ? 'node-pulse 1.6s ease-in-out infinite' : 'none',
                  transition: 'all 0.35s ease', cursor: 'default',
                }}>
                  {isDone ? (
                    <svg width="14" height="14" fill="none" stroke="rgba(0,212,255,0.88)" strokeWidth="2.5" viewBox="0 0 24 24">
                      <path d="M20 6L9 17l-5-5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : isActive ? (
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--cyan)', boxShadow: '0 0 10px var(--cyan-glow)' }} />
                  ) : (
                    <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 11, color: 'rgba(255,255,255,0.15)' }}>{i + 1}</span>
                  )}
                </div>

                <span style={{
                  fontSize: 8.5, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.07em',
                  textTransform: 'uppercase', textAlign: 'center', maxWidth: 44, lineHeight: 1.3,
                  color: isActive ? 'var(--cyan)' : isDone ? 'rgba(0,212,255,0.48)' : 'rgba(255,255,255,0.15)',
                  textShadow: isActive ? '0 0 10px rgba(0,212,255,0.50)' : 'none',
                  transition: 'all 0.35s ease',
                }}>{stage}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active stage pill */}
      <div style={{ textAlign: 'center', marginTop: 16 }}>
        <span style={{
          padding: '4px 16px', borderRadius: 999,
          border: '1px solid rgba(0,212,255,0.20)', background: 'rgba(0,212,255,0.06)',
          fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 11, letterSpacing: '0.14em',
          color: 'rgba(0,212,255,0.60)', textTransform: 'uppercase',
        }}>
          {stages[activeIdx] || stages[stages.length - 1]}
        </span>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════════
// MODE DATA
// ══════════════════════════════════════════════════════════════════════
const QUICK_FILLS = [
  { role: 'SDE-2', company: 'Flipkart' },
  { role: 'PM', company: 'Razorpay' },
  { role: 'Data Analyst', company: 'Zepto' },
];

const MODES = [
  {
    id: 'behavioral', label: 'BEHAVIORAL',
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7}
          d="M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z"/>
      </svg>
    ),
  },
  {
    id: 'technical', label: 'TECHNICAL',
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/>
      </svg>
    ),
  },
  {
    id: 'mixed', label: 'MIXED',
    icon: (
      <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.7}
          d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zm10 0a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/>
      </svg>
    ),
  },
];

// ══════════════════════════════════════════════════════════════════════
// HOME PAGE
// ══════════════════════════════════════════════════════════════════════
export default function Home() {
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [interviewMode, setInterviewMode] = useState('mixed');
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (role.trim() && company.trim()) {
      navigate('/interview', { state: { role: role.trim(), company: company.trim(), interviewMode } });
    }
  };

  return (
    <div style={{ minHeight: '100vh', position: 'relative' }}>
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
        <div className="nav-links">
          {['Dashboard','Library','Progress','Settings'].map((l,i) => (
            <button key={l} className={`nav-link${i===0?' active':''}`}>{l}</button>
          ))}
        </div>
        <div className="nav-user">
          <div className="nav-avatar">
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
            </svg>
          </div>
          <span className="nav-user-name">Alex R. ▾</span>
        </div>
      </nav>

      <main style={{ position: 'relative', zIndex: 1, padding: '78px 28px 40px', maxWidth: 1160, margin: '0 auto' }}>
        <div className="sci-card" style={{ display: 'grid', gridTemplateColumns: '46% 54%', minHeight: 580 }}>

          {/* ── LEFT: Setup ── */}
          <div style={{ padding: '30px 26px', borderRight: '1px solid rgba(0,212,255,0.07)' }}>
            <h1 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 20, letterSpacing: '0.06em', marginBottom: 20, color: 'var(--text-hi)' }}>
              INTERVIEW SETUP
            </h1>

            {/* Candidate Profile */}
            <div className="sci-sub-card" style={{ marginBottom: 12 }}>
              <div className="lbl" style={{ marginBottom: 12 }}>CANDIDATE PROFILE</div>
              {/* Quick fills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                {QUICK_FILLS.map(qf => (
                  <button key={qf.role}
                    onClick={() => { setRole(qf.role); setCompany(qf.company); }}
                    style={{ padding: '4px 12px', borderRadius: 999, border: '1px solid rgba(0,212,255,0.20)', background: 'rgba(0,212,255,0.05)', color: 'rgba(0,212,255,0.65)', fontSize: 11, fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: '0.06em', cursor: 'pointer', transition: 'all 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.borderColor='rgba(0,212,255,0.45)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor='rgba(0,212,255,0.20)'}
                  >{qf.role} · {qf.company}</button>
                ))}
              </div>
              <div className="sci-field">
                <label>Target Role</label>
                <input className="sci-input" placeholder="e.g. Senior AI Engineer" value={role} onChange={e => setRole(e.target.value)}/>
              </div>
              <div className="sci-field">
                <label>Company</label>
                <input className="sci-input" placeholder="e.g. Quantum Dynamics Inc." value={company} onChange={e => setCompany(e.target.value)}/>
              </div>
            </div>

            {/* Modes */}
            <div className="sci-sub-card">
              <div className="lbl" style={{ marginBottom: 14 }}>INTERVIEW MODES</div>
              <div className="mode-grid">
                {MODES.map(m => (
                  <button key={m.id} className={`mode-card${interviewMode===m.id?' active':''}`} onClick={() => setInterviewMode(m.id)}>
                    <div className="mode-icon">{m.icon}</div>
                    <span className="mode-label">{m.label}</span>
                  </button>
                ))}
              </div>
              <div className="mode-dots">
                {MODES.map(m => <div key={m.id} className={`mode-dot${interviewMode===m.id?' active':''}`}/>)}
              </div>
            </div>

            <form onSubmit={handleSubmit} style={{ marginTop: 18 }}>
              <button type="submit" className="btn-cyan" style={{ width: '100%', fontSize: 14, letterSpacing: '0.12em', paddingTop: 12, paddingBottom: 12 }}
                disabled={!role.trim() || !company.trim()}>
                <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-7-7l7 7-7 7"/>
                </svg>
                START SESSION
              </button>
            </form>
          </div>

          {/* ── RIGHT: KAI visualizer ── */}
          <div style={{ padding: '30px 26px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0 }}>

            {/* KAI header */}
            <div style={{ textAlign: 'center', marginBottom: 14 }}>
              <div className="lbl-cyan" style={{ marginBottom: 8 }}>AI INTERVIEWER</div>
              <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 52, color: 'var(--cyan)', letterSpacing: '0.12em', lineHeight: 1, textShadow: '0 0 32px rgba(0,212,255,0.65)' }}>
                KAI
              </div>
              <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, fontSize: 10, color: 'var(--text-lo)', fontFamily: 'Rajdhani', fontWeight: 600, letterSpacing: '0.18em', textTransform: 'uppercase' }}>
                <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%', background: 'var(--cyan)', boxShadow: '0 0 6px var(--cyan-glow)', animation: 'node-pulse 1.5s ease-in-out infinite' }} />
                LISTENING...
              </div>
            </div>

            {/* CSS+SVG Orb */}
            <KaiOrb size={240} />

            {/* Session Progress — interactive visual */}
            <div style={{ width: '100%', marginTop: 20 }}>
              <SessionProgressVisual activeIdx={1} />
            </div>
          </div>
        </div>

        {/* Performance section */}
        <div style={{ marginTop: 24 }}>
          <PerformanceDashboard />
        </div>
      </main>
    </div>
  );
}
