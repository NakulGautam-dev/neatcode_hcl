// client/src/components/Navbar.jsx
import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const Navbar = () => {
  const { user, isAuthenticated, isOfficer, logout, switchRole } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2 text-indigo-600 hover:text-indigo-700">
              <div className="w-9 h-9 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-sm">
                CA
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-slate-900">CitizenAid</span>
                <span className="text-xs ml-1 font-semibold text-indigo-600 uppercase tracking-wider bg-indigo-50 px-1.5 py-0.5 rounded">
                  AI
                </span>
              </div>
            </Link>

            {/* Sub-sector label */}
            <span className="hidden md:inline-block text-xs text-slate-400 pl-2 border-l border-slate-200">
              Smart Citizen Onboarding & Welfare Verification
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center space-x-1 sm:space-x-3">
            {isAuthenticated ? (
              <>
                <Link
                  to="/portal"
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    isActive('/portal')
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  Citizen Portal
                </Link>

                <Link
                  to="/apply"
                  className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                    isActive('/apply')
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  New Application
                </Link>

                {isOfficer && (
                  <Link
                    to="/officer"
                    className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                      location.pathname.startsWith('/officer')
                        ? 'bg-purple-100 text-purple-800'
                        : 'text-purple-700 hover:bg-purple-50'
                    }`}
                  >
                    Officer Cockpit
                  </Link>
                )}

                {/* Role Switcher Pill for Testing */}
                <div className="hidden lg:flex items-center space-x-1 bg-slate-100 p-1 rounded-full text-xs">
                  <button
                    type="button"
                    onClick={() => switchRole('CITIZEN')}
                    className={`px-2.5 py-1 rounded-full font-medium transition-all ${
                      user?.role === 'CITIZEN' ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Citizen View
                  </button>
                  <button
                    type="button"
                    onClick={() => switchRole('OFFICER')}
                    className={`px-2.5 py-1 rounded-full font-medium transition-all ${
                      user?.role === 'OFFICER' ? 'bg-purple-600 text-white shadow' : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    Officer View
                  </button>
                </div>

                {/* User menu & Logout */}
                <div className="flex items-center pl-3 border-l border-slate-200 space-x-3">
                  <div className="text-right hidden sm:block">
                    <p className="text-xs font-semibold text-slate-800 leading-tight">{user?.fullName || 'User'}</p>
                    <p className="text-[10px] text-slate-500 uppercase tracking-wider">{user?.role}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs px-2.5 py-1.5 border border-slate-300 rounded-md text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Sign Out
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 rounded-md"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-md shadow-sm transition-colors"
                >
                  Register
                </Link>
              </div>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};
