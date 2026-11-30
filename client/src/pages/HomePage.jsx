// client/src/pages/HomePage.jsx
import React from 'react';
import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="max-w-6xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      {/* Hero Section */}
      <div className="text-center py-12 border-b border-slate-200">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-200 rounded-full text-indigo-700 text-xs font-bold mb-4 shadow-sm">
          <span>🏛️</span> Public Sector Welfare & Citizen Onboarding Architecture
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
          Eliminating the <span className="text-indigo-600">"Document Discrepancy Trap"</span> in Public Welfare
        </h1>
        <p className="max-w-2xl mx-auto text-base text-slate-600 mt-4 leading-relaxed">
          Over 40% of welfare applications face weeks of delay due to minor clerical mismatches. CitizenAid AI provides instant pre-submission document screening with Google Gemini, deterministic statutory rule enforcement, and a human officer review cockpit.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/apply"
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-sm shadow-md transition-all"
          >
            Start Citizen Onboarding Wizard →
          </Link>
          <Link
            to="/officer"
            className="px-6 py-3 bg-slate-900 hover:bg-black text-white font-bold rounded-xl text-sm shadow-md transition-all"
          >
            Open Officer Verification Cockpit ⚖️
          </Link>
        </div>
      </div>

      {/* 3 Core Architecture Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-12">
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center text-xl mb-4">
            ⚡
          </div>
          <h3 className="text-base font-bold text-slate-900">Deterministic Rules Engine</h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Statutory criteria (Age &ge; 18, Annual Income &le; $35,000) are strictly evaluated purely in JavaScript. AI is never allowed to hallucinate on legal statutory laws.
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center text-xl mb-4">
            🤖
          </div>
          <h3 className="text-base font-bold text-slate-900">Gemini Semantic AI</h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Multimodal document extraction, fuzzy token name matching, income consistency check (&plusmn;5%), and empathetic plain-language citizen guidance generation.
          </p>
        </div>

        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl mb-4">
            ⚖️
          </div>
          <h3 className="text-base font-bold text-slate-900">Human-In-The-Loop Cockpit</h3>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            AI recommends, but human verification officers hold exclusive authority. Complete side-by-side inspection with mandatory audited justification remarks.
          </p>
        </div>
      </div>
    </div>
  );
}
