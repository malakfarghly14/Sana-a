import { api, requestWithFallback } from './api.js';

export async function submitContactMessage(payload) {
  return requestWithFallback(
    () => api.post('/contact', payload),
    () => ({ success: true, id: `msg_${Date.now()}` })
  );
}

export default {
  submitContactMessage,
};
