import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Restore session on initial application mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await authApi.getMe();
        if (data.success && data.user) {
          setUser(data.user);
        }
      } catch (err) {
        // No active session or expired cookie/token - user is guest
        localStorage.removeItem('grofinity_token');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    if (data.success && data.user) {
      if (data.token) {
        localStorage.setItem('grofinity_token', data.token);
      }
      setUser(data.user);
    }
    return data;
  };

  const register = async (userData) => {
    const data = await authApi.register(userData);
    if (data.success && data.user) {
      if (data.token) {
        localStorage.setItem('grofinity_token', data.token);
      }
      setUser(data.user);
    }
    return data;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout network failure, ensure local cleanup
    } finally {
      localStorage.removeItem('grofinity_token');
      setUser(null);
    }
  };

  /**
   * Mark current user as email-verified in local context state.
   * Called after the VerifyEmail page receives a success response.
   */
  const markEmailVerified = () => {
    setUser((prev) => (prev ? { ...prev, isEmailVerified: true } : prev));
  };

  /**
   * Request a fresh verification email (must be logged in).
   */
  const resendVerification = async () => {
    return await authApi.resendVerification();
  };

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isEmailVerified: user?.isEmailVerified ?? false,
    login,
    register,
    logout,
    markEmailVerified,
    resendVerification
  };

  return (
    <AuthContext.Provider value={value}>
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
