// client/src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('citizenaid_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('citizenaid_token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('citizenaid_token');
      if (savedToken) {
        try {
          const profile = await authService.getMe();
          if (profile) setUser(profile);
        } catch {
          // Token expired or invalid
          logout();
        }
      }
      setLoading(false);
    };

    initAuth();

    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('auth:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('auth:unauthorized', handleUnauthorized);
  }, []);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authService.login(email, password);
      const userPayload = data.user || {
        _id: 'usr_' + Date.now(),
        fullName: email.split('@')[0].toUpperCase(),
        email,
        role: email.includes('officer') ? 'OFFICER' : 'CITIZEN',
      };
      const tokenPayload = data.token || 'demo-token-' + Date.now();

      setUser(userPayload);
      setToken(tokenPayload);
      localStorage.setItem('citizenaid_user', JSON.stringify(userPayload));
      localStorage.setItem('citizenaid_token', tokenPayload);
      return userPayload;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await authService.register(userData);
      const userPayload = data.user || {
        _id: 'usr_' + Date.now(),
        fullName: userData.fullName,
        email: userData.email,
        role: userData.role || 'CITIZEN',
      };
      const tokenPayload = data.token || 'demo-token-' + Date.now();

      setUser(userPayload);
      setToken(tokenPayload);
      localStorage.setItem('citizenaid_user', JSON.stringify(userPayload));
      localStorage.setItem('citizenaid_token', tokenPayload);
      return userPayload;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('citizenaid_user');
    localStorage.removeItem('citizenaid_token');
  };

  const switchRole = (newRole) => {
    if (!user) return;
    const updated = { ...user, role: newRole };
    setUser(updated);
    localStorage.setItem('citizenaid_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isOfficer: user?.role === 'OFFICER' || user?.role === 'ADMIN',
        isAdmin: user?.role === 'ADMIN',
        loading,
        login,
        register,
        logout,
        switchRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
