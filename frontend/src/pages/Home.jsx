import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const QUICK_FILLS = [
  { role: 'SDE-2', company: 'Flipkart' },
  { role: 'PM', company: 'Razorpay' },
  { role: 'Data Analyst', company: 'Zepto' },
];

const MODES = [
  {
    id: 'behavioral',
    label: 'Behavioral',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    ),
    description: 'Focus on soft skills and experience.',
  },
  {
    id: 'technical',
    label: 'Technical',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17H3a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2h-2" />
      </svg>
    ),
    description: 'Coding, system design, or domain knowledge.',
  },
  {
    id: 'mixed',
    label: 'Mixed',
    icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    description: 'A balanced mix of both types.',
  },
];

function Home() {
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

  const applyQuickFill = (qf) => {
    setRole(qf.role);
    setCompany(qf.company);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-indigo-50 p-4">
      <div className="bg-white rounded-2xl shadow-lg w-full max-w-xl p-8 sm:p-10">

        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-5">
          <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
          </svg>
          <span className="text-indigo-600 font-bold text-base tracking-tight">InterviewAI</span>
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center leading-tight">
          Prepare for your next interview
        </h1>
        <p className="text-gray-400 text-sm text-center mt-2 mb-6">
          Configure your mock interview session to match your upcoming role.
        </p>

        {/* Quick Fill */}
        <div className="flex flex-wrap items-center gap-2 mb-6 justify-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Quick Fill:</span>
          {QUICK_FILLS.map((qf) => (
            <button
              key={qf.role + qf.company}
              type="button"
              onClick={() => applyQuickFill(qf)}
              className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium rounded-full transition-colors border border-indigo-100"
            >
              {qf.role} · {qf.company}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Inputs Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Target Role</label>
              <input
                type="text"
                placeholder="e.g. Senior Frontend Engineer"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Company Name</label>
              <input
                type="text"
                placeholder="e.g. Google"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Interview Mode */}
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-3">Interview Mode</label>
            <div className="grid grid-cols-3 gap-3">
              {MODES.map((mode) => {
                const isSelected = interviewMode === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => setInterviewMode(mode.id)}
                    className={`flex flex-col items-start p-4 rounded-xl border-2 text-left transition-all duration-150 ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50 shadow-sm'
                        : 'border-gray-100 bg-white hover:border-indigo-200 hover:bg-indigo-50/50'
                    }`}
                  >
                    <span className={`mb-2 ${isSelected ? 'text-indigo-600' : 'text-gray-400'}`}>
                      {mode.icon}
                    </span>
                    <span className={`font-semibold text-sm mb-1 ${isSelected ? 'text-indigo-700' : 'text-gray-700'}`}>
                      {mode.label}
                    </span>
                    <span className="text-xs text-gray-400 leading-tight">{mode.description}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!role.trim() || !company.trim()}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors shadow-sm text-sm mt-2"
          >
            Start Interview
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}

export default Home;
