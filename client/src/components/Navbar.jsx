// client/src/components/Navbar.jsx
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const location = useLocation();
  const { user, switchRole } = useAuth();

  const navLinks = [
    { to: '/apply', label: 'Citizen Onboarding' },
    { to: '/track', label: 'Track Application' },
    { to: '/officer', label: 'Officer Cockpit' },
  ];

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Portal Identity */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-md">
              🏛️
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight">
                CitizenAid <span className="text-indigo-600">AI</span>
              </span>
              <span className="block text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                State Welfare & Public Onboarding
              </span>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex space-x-1">
            {navLinks.map((link) => {
              const active = location.pathname.startsWith(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Role Switcher Pill for Easy Evaluation Demo */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-100 p-1 rounded-lg flex items-center border border-slate-200 text-xs">
              <span className="px-2 text-slate-500 font-medium hidden sm:inline">Role:</span>
              <button
                type="button"
                onClick={() => switchRole('CITIZEN')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  user?.role === 'CITIZEN'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Citizen
              </button>
              <button
                type="button"
                onClick={() => switchRole('OFFICER')}
                className={`px-2.5 py-1 rounded-md font-semibold transition-all ${
                  user?.role === 'OFFICER'
                    ? 'bg-white text-indigo-600 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Officer
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
