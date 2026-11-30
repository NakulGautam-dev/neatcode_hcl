// client/src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('citizenaid_user');
    const token = localStorage.getItem('citizenaid_token');
    if (savedUser && token) {
      setUser(JSON.parse(savedUser));
    } else {
      // Default demo user (Citizen)
      const defaultUser = {
        fullName: 'Robert J. Smith',
        email: 'citizen.robert@example.com',
        role: 'CITIZEN',
      };
      setUser(defaultUser);
    }
    setLoading(false);
  }, []);

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('citizenaid_user', JSON.stringify(userData));
    localStorage.setItem('citizenaid_token', token);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('citizenaid_user');
    localStorage.removeItem('citizenaid_token');
  };

  const switchRole = (newRole) => {
    const updated = {
      ...user,
      role: newRole,
      fullName: newRole === 'OFFICER' ? 'Senior Officer Miller' : 'Robert J. Smith',
      email: newRole === 'OFFICER' ? 'officer.miller@gov.org' : 'citizen.robert@example.com',
    };
    setUser(updated);
    localStorage.setItem('citizenaid_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
