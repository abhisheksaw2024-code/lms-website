import { api } from './api';

export const authApi = {
  /**
   * Register a new student account
   */
  async register(data) {
    const response = await api.post('/auth/register', data);
    return response.data;
  },

  /**
   * Log in user with credentials
   */
  async login(credentials) {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  /**
   * Log out user and clear cookie
   */
  async logout() {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  /**
   * Fetch current authenticated user session
   */
  async getMe() {
    const response = await api.get('/auth/me');
    return response.data;
  }
};

