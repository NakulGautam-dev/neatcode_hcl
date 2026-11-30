// client/src/layouts/MainLayout.jsx
import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

export const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-1">
          <p className="font-medium text-slate-600">
            CitizenAid AI — Automated Citizen Onboarding & Welfare Verification Platform
          </p>
          <p className="text-slate-400">
            Prototype Environment: All personal identities, documents, and records processed are 100% synthetic.
          </p>
        </div>
      </footer>
    </div>
  );
};
