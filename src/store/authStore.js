import { create } from 'zustand';
import { mockUsers } from '../mocks/users.js';
import { useCartStore } from './cartStore.js';
import { useWishlistStore } from './wishlistStore.js';
import { useCompareStore } from './compareStore.js';

const STORAGE_KEY = 'sonaa_auth_user';

function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const initialUser = loadStoredUser();

export const useAuthStore = create((set) => ({
  user: initialUser,
  isAuthenticated: Boolean(initialUser),

  loginWithUser: (user) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    useCartStore.getState().loadUserCart(user?.id);
    useWishlistStore.getState().loadUserWishlist(user?.id);
    useCompareStore.getState().loadCompareItems();
    set({ user, isAuthenticated: true });
  },

  loginDemoCustomer: () => {
    const demoUser = mockUsers[0];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(demoUser));
    useCartStore.getState().loadUserCart(demoUser.id);
    useWishlistStore.getState().loadUserWishlist(demoUser.id);
    useCompareStore.getState().loadCompareItems();
    set({ user: demoUser, isAuthenticated: true });
  },

  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem('sonaa_token');
    useCartStore.getState().clearCart();
    useWishlistStore.getState().clearWishlist();
    useCompareStore.getState().clearCompare();
    set({ user: null, isAuthenticated: false });
  },

  updateUserProfile: (updates) =>
    set((state) => {
      if (!state.user) return state;
      const updated = { ...state.user, ...updates };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return { user: updated };
    }),
}));

if (typeof window !== 'undefined') {
  window.addEventListener('sonaa:unauthorized', () => {
    const state = useAuthStore.getState();
    if (state.isAuthenticated) {
      state.logout();
    }
  });
}

export default useAuthStore;
