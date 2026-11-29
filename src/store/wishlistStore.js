import { create } from 'zustand';
import { api } from '../services/api.js';
import { toggleWishlistApi } from '../services/cartService.js';

function hasToken() {
  return Boolean(localStorage.getItem('sonaa_token'));
}

export const useWishlistStore = create((set, get) => ({
  items: [],

  loadUserWishlist: async () => {
    if (!hasToken()) {
      set({ items: [] });
      return;
    }
    try {
      const res = await api.get('/wishlist');
      const rows = res?.data?.data || [];
      set({
        items: rows.map((r) => ({ productId: r.product_id || r.productId })),
      });
    } catch {
      set({ items: [] });
    }
  },

  clearWishlist: () => set({ items: [] }),

  toggleWishlist: (productId) => {
    set((state) => {
      const exists = state.items.some((item) => item.productId === productId);
      return {
        items: exists
          ? state.items.filter((item) => item.productId !== productId)
          : [...state.items, { productId }],
      };
    });
    if (hasToken()) {
      toggleWishlistApi(productId).catch(() => {});
    }
  },

  isWishlisted: (productId) =>
    get().items.some((item) => item.productId === productId),
}));

if (hasToken()) {
  useWishlistStore.getState().loadUserWishlist();
}

export default useWishlistStore;
