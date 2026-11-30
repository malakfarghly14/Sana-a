import axios from 'axios';
import { site } from '../config/site.js';

export const api = axios.create({
  baseURL: site.apiBaseUrl,
  timeout: site.apiTimeoutMs,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('sonaa_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    if (typeof config.headers.delete === 'function') {
      config.headers.delete('Content-Type');
    } else {
      delete config.headers['Content-Type'];
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || '';
    const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');

    if (status === 401 && !isAuthAttempt && typeof window !== 'undefined') {
      localStorage.removeItem('sonaa_token');
      localStorage.removeItem('sonaa_auth_user');
      window.dispatchEvent(new Event('sonaa:unauthorized'));
    }

    return Promise.reject(error);
  }
);

/**
 * Calls the real backend API first; if the server or database is unavailable,
 * gracefully falls back to local mock data so the UI stays functional.
 */
export async function requestWithFallback(apiCall, fallbackFn) {
  try {
    const res = await apiCall();
    const payload = res?.data;
    return payload?.data !== undefined ? payload.data : payload;
  } catch (err) {
    if (typeof fallbackFn === 'function' && (!err.response || err.response.status >= 500)) {
      return fallbackFn();
    }
    throw err;
  }
}

export default api;
