import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

function Report() {
  const location = useLocation();
  const navigate = useNavigate();
  const { messages, role, company } = location.state || { messages: [] };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-indigo-600 py-6 px-8 text-white text-center">
          <h1 className="text-3xl font-bold">Interview Scorecard</h1>
          <p className="mt-2 text-indigo-100">{role} at {company}</p>
        </div>
        
        <div className="p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Transcript Overview</h2>
          
          <div className="space-y-6 mb-8">
            {messages.length === 0 ? (
              <p className="text-gray-500 italic">No interview transcript available.</p>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className="border-b border-gray-100 pb-4">
                  <p className={`text-xs font-bold uppercase tracking-wider mb-1 ${msg.role === 'assistant' ? 'text-indigo-600' : 'text-gray-500'}`}>
                    {msg.role === 'assistant' ? 'interviewer' : 'candidate'}
                  </p>
                  <p className="text-gray-800">{msg.content}</p>
                </div>
              ))
            )}
          </div>
          
          <div className="flex justify-center mt-8">
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-indigo-600 text-white font-medium rounded-md shadow-sm hover:bg-indigo-700 transition-colors"
            >
              Start New Interview
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Report;
