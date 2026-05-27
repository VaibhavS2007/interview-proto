import React, { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { getSessions, computeStats, clearSessions } from '../utils/storage';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div style={{ background: '#0a1230', border: '1px solid rgba(0,212,255,0.20)', borderRadius: 10, padding: '8px 14px', boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}>
      <p style={{ color: 'var(--text-mid)', fontSize: 11, marginBottom: 2, fontFamily: 'Rajdhani', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{d.label}</p>
      <p style={{ color: 'var(--cyan)', fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 14 }}>{d.score} / 10</p>
    </div>
  );
};

function SkillBar({ label, value, isWeak }) {
  const color = value >= 7.5 ? '#00ff99' : value >= 5.5 ? '#ffa726' : '#ff3366';
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
        <span style={{ fontFamily: 'Exo 2', fontSize: 13, color: 'var(--text-mid)' }}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {isWeak && (
            <span style={{ fontSize: 9, background: 'rgba(255,51,102,0.12)', color: '#ff5577', padding: '2px 8px', borderRadius: 999, fontFamily: 'Rajdhani', fontWeight: 700, letterSpacing: '0.08em' }}>
              FOCUS
            </span>
          )}
          <span style={{ fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 700, color: 'rgba(255,255,255,0.80)' }}>{value || '—'}</span>
        </div>
      </div>
      <div className="mbar-track">
        <div className="mbar-fill" style={{ width: `${((value || 0) / 10) * 100}%`, background: color, boxShadow: `0 0 8px ${color}55` }} />
      </div>
    </div>
  );
}

export function PerformanceDashboard() {
  const [sessions, setSessions] = useState(() => getSessions());
  const [confirmClear, setConfirmClear] = useState(false);
  const stats = useMemo(() => computeStats(sessions), [sessions]);

  const handleClear = () => { clearSessions(); setSessions([]); setConfirmClear(false); };

  if (!stats) {
    return (
      <div className="sci-card" style={{ padding: '40px 24px', textAlign: 'center', marginTop: 4 }}>
        <div style={{ fontSize: 36, marginBottom: 14 }}>📊</div>
        <h3 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 16, color: 'rgba(255,255,255,0.65)', marginBottom: 6, letterSpacing: '0.04em' }}>
          NO SESSIONS YET
        </h3>
        <p style={{ color: 'var(--text-lo)', fontSize: 13 }}>Complete your first interview to unlock performance tracking.</p>
      </div>
    );
  }

  const trendUp = stats.trend > 0;
  const radarData = [
    { subject: 'Clarity',    value: (stats.bySkill.clarity   || 0) * 10 },
    { subject: 'Depth',      value: (stats.bySkill.depth     || 0) * 10 },
    { subject: 'Relevance',  value: (stats.bySkill.relevance || 0) * 10 },
    { subject: 'Behavioral', value: ((stats.byCategory?.behavioral || 0)) * 10 },
    { subject: 'Technical',  value: ((stats.byCategory?.technical  || 0)) * 10 },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* Section header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 2px' }}>
        <div className="lbl" style={{ fontSize: 12 }}>YOUR PROGRESS</div>
        <button
          onClick={() => setConfirmClear(true)}
          style={{ fontFamily: 'Rajdhani', fontSize: 11, fontWeight: 600, color: 'rgba(255,51,102,0.45)', background: 'none', border: 'none', cursor: 'pointer', letterSpacing: '0.04em', transition: 'color 0.2s' }}
          onMouseEnter={e => e.target.style.color = '#ff3366'}
          onMouseLeave={e => e.target.style.color = 'rgba(255,51,102,0.45)'}
        >
          CLEAR HISTORY
        </button>
      </div>

      {/* Confirm clear */}
      {confirmClear && (
        <div style={{ background: 'rgba(255,40,80,0.07)', border: '1px solid rgba(255,40,80,0.20)', borderRadius: 12, padding: '14px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <p style={{ color: '#ff5577', fontSize: 13, fontFamily: 'Rajdhani', fontWeight: 600 }}>Delete all session data? This resets adaptive targeting.</p>
          <div style={{ display: 'flex', gap: 8, marginLeft: 16 }}>
            <button onClick={handleClear} style={{ background: '#ff3366', color: '#fff', padding: '5px 16px', borderRadius: 8, border: 'none', cursor: 'pointer', fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 12 }}>CONFIRM</button>
            <button onClick={() => setConfirmClear(false)} style={{ background: 'none', border: 'none', color: 'var(--text-lo)', padding: '5px 12px', cursor: 'pointer', fontFamily: 'Rajdhani', fontSize: 12 }}>Cancel</button>
          </div>
        </div>
      )}

      {/* Stat cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
        {[
          { label: 'AVG SCORE',    value: `${stats.avgScore}`, sub: `${stats.totalSessions} sessions`, color: 'var(--cyan)' },
          { label: 'TREND',        value: `${trendUp ? '↑' : '↓'} ${Math.abs(stats.trend)}`, sub: 'vs last 3', color: trendUp ? '#00ff99' : '#ff3366' },
          { label: 'FOCUS AREAS',  value: `${stats.weakAreas.length}`, sub: stats.weakAreas.length ? 'AI will target these' : 'Looking good!', color: stats.weakAreas.length ? '#ffa726' : '#00ff99' },
        ].map(c => (
          <div key={c.label} className="stat-card">
            <div className="lbl" style={{ fontSize: 9 }}>{c.label}</div>
            <div style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 28, color: c.color, marginTop: 4, textShadow: `0 0 16px ${c.color}50` }}>{c.value}</div>
            <div style={{ fontSize: 11, color: 'var(--text-lo)', fontFamily: 'Rajdhani', marginTop: 2 }}>{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 12 }}>
        <div className="sci-sub-card">
          <div className="lbl" style={{ marginBottom: 16 }}>SCORE TREND</div>
          <ResponsiveContainer width="100%" height={140}>
            <LineChart data={stats.scoreTrend} margin={{ top: 4, right: 6, left: -28, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
              <XAxis dataKey="n" tick={{ fill: 'rgba(255,255,255,0.22)', fontSize: 10, fontFamily: 'Rajdhani' }} />
              <YAxis domain={[0,10]} tick={{ fill: 'rgba(255,255,255,0.22)', fontSize: 10, fontFamily: 'Rajdhani' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="score" stroke="var(--cyan)" strokeWidth={2.5}
                dot={{ fill: 'var(--cyan)', r: 4, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: 'var(--cyan-soft)', strokeWidth: 0, filter: 'drop-shadow(0 0 6px var(--cyan))' }}
                connectNulls
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="sci-sub-card">
          <div className="lbl" style={{ marginBottom: 4 }}>SKILL RADAR</div>
          <ResponsiveContainer width="100%" height={140}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="rgba(0,212,255,0.08)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.28)', fontSize: 9, fontFamily: 'Rajdhani' }} />
              <PolarRadiusAxis angle={30} domain={[0,100]} tick={false} axisLine={false} />
              <Radar dataKey="value" stroke="var(--cyan)" fill="var(--cyan)" fillOpacity={0.14} strokeWidth={1.8}
                dot={{ fill: 'var(--cyan)', r: 2 }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Skill breakdown */}
      <div className="sci-sub-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div className="lbl">SKILL BREAKDOWN</div>
        <SkillBar label="Communication Clarity" value={stats.bySkill.clarity}   isWeak={stats.weakAreas.includes('communication_clarity')} />
        <SkillBar label="Technical Depth"       value={stats.bySkill.depth}     isWeak={stats.weakAreas.includes('technical_depth')} />
        <SkillBar label="Relevance"             value={stats.bySkill.relevance} isWeak={stats.weakAreas.includes('relevance')} />
      </div>

      {/* AI focus callout */}
      {stats.weakAreas.length > 0 && (
        <div style={{ background: 'rgba(255,167,38,0.05)', border: '1px solid rgba(255,167,38,0.18)', borderRadius: 12, padding: '16px 20px' }}>
          <p style={{ color: '#ffa726', fontFamily: 'Rajdhani', fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', marginBottom: 10 }}>
            🎯 AI WILL TARGET IN NEXT SESSION:
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {stats.weakAreas.map(a => {
              const labels = { technical_depth: 'Technical Depth', communication_clarity: 'Communication Clarity', relevance: 'Relevance' };
              const vals   = { technical_depth: stats.bySkill.depth, communication_clarity: stats.bySkill.clarity, relevance: stats.bySkill.relevance };
              return (
                <div key={a} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#ffa726', flexShrink: 0 }} />
                  <span style={{ fontSize: 12, color: 'rgba(255,167,38,0.65)', fontFamily: 'Exo 2' }}>
                    {labels[a]} — avg {vals[a]} over {stats.totalSessions} sessions
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent sessions */}
      <div className="sci-card" style={{ overflow: 'hidden', padding: 0 }}>
        <div className="lbl" style={{ padding: '14px 20px 8px' }}>RECENT SESSIONS</div>
        {stats.recentSessions.map((s, i) => {
          const c = s.overallScore >= 7.5 ? '#00ff99' : s.overallScore >= 5.5 ? '#ffa726' : '#ff3366';
          return (
            <div key={s.id || i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 20px', borderTop: '1px solid rgba(0,212,255,0.05)', transition: 'background 0.15s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.75)', marginBottom: 2, fontFamily: 'Exo 2' }}>
                  {s.role} <span style={{ color: 'var(--text-lo)', fontWeight: 400 }}>@</span> {s.company}
                </p>
                <p style={{ fontSize: 10, color: 'var(--text-lo)', fontFamily: 'Rajdhani', letterSpacing: '0.04em' }}>
                  {new Date(s.date).toLocaleDateString()} · {s.mode?.toUpperCase()}
                </p>
              </div>
              <span style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: 20, color: c, textShadow: `0 0 12px ${c}60` }}>
                {s.overallScore?.toFixed(1) || '—'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
