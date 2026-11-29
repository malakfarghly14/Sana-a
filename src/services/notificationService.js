import { api, requestWithFallback } from './api.js';

export async function getNotifications() {
  return requestWithFallback(() => api.get('/notifications'), () => []);
}

export async function markNotificationRead(id) {
  return requestWithFallback(() => api.patch(`/notifications/${id}/read`), () => ({ success: true }));
}

export async function markAllNotificationsRead() {
  return requestWithFallback(() => api.patch('/notifications/read-all'), () => ({ success: true }));
}

export default {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
