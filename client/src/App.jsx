// client/src/App.jsx
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import ApplicationWizard from './pages/ApplicationWizard';
import TrackApplication from './pages/TrackApplication';
import OfficerCockpit from './pages/OfficerCockpit';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/apply" element={<ApplicationWizard />} />
          <Route path="/track" element={<TrackApplication />} />
          <Route path="/officer" element={<OfficerCockpit />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        CitizenAid AI Platform • HCL Placement Hackathon Prototype • 100% Synthetic Data & Guardrailed Architecture
      </footer>
    </div>
  );
}
