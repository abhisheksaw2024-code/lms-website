import axios from 'axios';

// Base API instance with standard configurations
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Attach JWT token from localStorage if present (for reliable cross-domain authentication)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('grofinity_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Global response interceptor for token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // If token is invalid or expired, clear local storage
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('grofinity_token');
    }
    return Promise.reject(error);
  }
);

// Health check service
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

