import axios from 'axios';

// Base API instance with standard configurations
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Health check service
export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

