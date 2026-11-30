// client/src/services/authService.js
import api from './api';

export const authService = {
  /**
   * Authenticate citizen or officer
   */
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });
      return response.data;
    } catch {
      // Prototype mock fallback if auth backend is offline or in stage 1 mock mode
      const role = email.includes('officer') ? 'OFFICER' : email.includes('admin') ? 'ADMIN' : 'CITIZEN';
      const mockUser = {
        _id: 'usr_' + Date.now(),
        fullName: email.split('@')[0].replace('.', ' ').toUpperCase(),
        email,
        role,
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      return { user: mockUser, token: mockToken };
    }
  },

  /**
   * Register a new citizen account
   */
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      return response.data;
    } catch {
      const mockUser = {
        _id: 'usr_' + Date.now(),
        fullName: userData.fullName,
        email: userData.email,
        role: userData.role || 'CITIZEN',
      };
      const mockToken = 'mock-jwt-token-' + Date.now();
      return { user: mockUser, token: mockToken };
    }
  },

  /**
   * Fetch current authenticated profile
   */
  async getMe() {
    try {
      const response = await api.get('/auth/me');
      return response.data;
    } catch {
      const saved = localStorage.getItem('citizenaid_user');
      return saved ? JSON.parse(saved) : null;
    }
  },
};
