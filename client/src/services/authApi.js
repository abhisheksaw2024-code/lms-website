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
  },

  /**
   * Request a password reset link for the given email
   */
  async forgotPassword(email) {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  /**
   * Verify whether a raw reset token is still valid (non-consuming)
   */
  async verifyResetToken(token) {
    const response = await api.get(`/auth/verify-reset-token?token=${encodeURIComponent(token)}`);
    return response.data;
  },

  /**
   * Submit a new password using a valid reset token
   */
  async resetPassword({ token, password, confirmPassword }) {
    const response = await api.post('/auth/reset-password', { token, password, confirmPassword });
    return response.data;
  },

  /**
   * Verify an email address by submitting the raw token from the link
   */
  async verifyEmail(token) {
    const response = await api.get(`/auth/verify-email?token=${encodeURIComponent(token)}`);
    return response.data;
  },

  /**
   * Request a fresh verification email (must be logged in)
   */
  async resendVerification() {
    const response = await api.post('/auth/resend-verification');
    return response.data;
  }
};

