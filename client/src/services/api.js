import axios from 'axios';

// Base API instance with standard configurations
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Lightweight in-memory GET cache + in-flight request deduplication
const responseCache = new Map();
const inFlightRequests = new Map();

export const cachedGet = async (key, fetcher, ttlMs = 60000) => {
  const now = Date.now();
  const cached = responseCache.get(key);
  if (cached && now < cached.expiresAt) {
    return cached.data;
  }

  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const promise = Promise.resolve()
    .then(fetcher)
    .then((data) => {
      if (data && data.success !== false) {
        responseCache.set(key, { data, expiresAt: Date.now() + ttlMs });
      }
      return data;
    })
    .finally(() => {
      inFlightRequests.delete(key);
    });

  inFlightRequests.set(key, promise);
  return promise;
};

export const invalidateApiCache = (prefix = '') => {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) {
      responseCache.delete(key);
    }
  }
};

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

