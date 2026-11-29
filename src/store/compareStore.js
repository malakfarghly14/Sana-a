import { create } from 'zustand';
import { site } from '../config/site.js';
import { api } from '../services/api.js';
import { getCompareApi } from '../services/cartService.js';

function hasToken() {
  return Boolean(localStorage.getItem('sonaa_token'));
}

export const useCompareStore = create((set, get) => ({
  productIds: [],

  loadCompareItems: async () => {
    if (!hasToken()) {
      set({ productIds: [] });
      return;
    }
    try {
      const rows = await getCompareApi();
      set({
        productIds: (Array.isArray(rows) ? rows : []).map(
          (r) => r.product_id || r.productId
        ),
      });
    } catch {
      set({ productIds: [] });
    }
  },

  clearCompare: () => set({ productIds: [] }),

  addToCompare: (productId) => {
    set((state) => {
      if (state.productIds.includes(productId)) return state;
      if (state.productIds.length >= site.maxCompareItems) return state;
      return { productIds: [...state.productIds, productId] };
    });
    if (hasToken()) {
      api.post(`/compare/${productId}`).catch(() => {});
    }
  },

  removeFromCompare: (productId) => {
    set((state) => ({
      productIds: state.productIds.filter((id) => id !== productId),
    }));
    if (hasToken()) {
      api.delete(`/compare/${productId}`).catch(() => {});
    }
  },

  isInCompare: (productId) => get().productIds.includes(productId),
}));

if (hasToken()) {
  useCompareStore.getState().loadCompareItems();
}

export default useCompareStore;
