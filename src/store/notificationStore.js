import { create } from 'zustand';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
} from '../services/notificationService.js';

function mapNotification(n) {
  return {
    id: n.id,
    type: n.type || 'order',
    title: n.title,
    message: n.message,
    time: n.created_at || 'الآن',
    read: Boolean(n.is_read),
    to: n.link_url || null,
  };
}

const PORTAL_KEY = {
  seller: 'items',
  courier: 'courierItems',
  customer: 'customerItems',
  admin: 'adminItems',
};

export const useNotificationStore = create((set) => ({
  items: [],
  courierItems: [],
  customerItems: [],
  adminItems: [],

  fetchNotifications: async (portal = 'seller') => {
    if (!localStorage.getItem('sonaa_token')) return;
    try {
      const rows = await getNotifications();
      const mapped = (Array.isArray(rows) ? rows : []).map(mapNotification);
      const key = PORTAL_KEY[portal] || 'items';
      set({ [key]: mapped });
    } catch {
      // Ignore transient errors
    }
  },

  markPortalAsRead: async (portal, id) => {
    const key = PORTAL_KEY[portal] || 'items';
    set((state) => ({
      [key]: state[key].map((item) =>
        item.id === id ? { ...item, read: true } : item
      ),
    }));
    await markNotificationRead(id).catch(() => {});
  },

  markAllPortalAsRead: async (portal) => {
    const key = PORTAL_KEY[portal] || 'items';
    set((state) => ({
      [key]: state[key].map((item) => ({ ...item, read: true })),
    }));
    await markAllNotificationsRead().catch(() => {});
  },
}));

export default useNotificationStore;
