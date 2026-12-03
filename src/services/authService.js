import { api, requestWithFallback } from './api.js';
import { mockUsers } from '../mocks/users.js';

export async function getCurrentUser() {
  return requestWithFallback(
    () => api.get('/auth/me'),
    () => mockUsers[0]
  );
}

export async function login(credentials) {
  const res = await api.post('/auth/login', credentials);
  const payload = res?.data;
  return payload?.data !== undefined ? payload.data : payload;
}

export async function register(payload) {
  return requestWithFallback(
    () => api.post('/auth/register', payload),
    () => ({
      user: { ...payload, id: `usr_${Date.now()}`, role: payload.role || 'customer' },
      token: 'mock_token_123',
    })
  );
}

export async function updateProfile(payload) {
  return requestWithFallback(
    () => api.patch('/auth/profile', payload),
    () => ({ success: true })
  );
}

export default {
  getCurrentUser,
  login,
  register,
  updateProfile,
};
