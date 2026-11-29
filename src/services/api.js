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
  return config;
});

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
