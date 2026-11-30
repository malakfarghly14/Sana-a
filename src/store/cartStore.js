import { create } from 'zustand';
import { getProductById } from '../services/productService.js';
import {
  getInitialCart,
  addToCartApi,
  updateCartQuantityApi,
  removeFromCartApi,
  clearCartApi,
} from '../services/cartService.js';
import { getMediaUrl } from '../services/mediaService.js';

function hasToken() {
  return Boolean(localStorage.getItem('sonaa_token'));
}

export const useCartStore = create((set, get) => ({
  items: [],
  hydratedProducts: {},
  isLoading: false,

  loadUserCart: async () => {
    if (!hasToken()) {
      set({ items: [] });
      return;
    }
    try {
      const rows = await getInitialCart();
      const mapped = (Array.isArray(rows) ? rows : []).map((r) => ({
        productId: r.product_id || r.productId,
        quantity: Number(r.quantity || 1),
      }));
      const hydrated = { ...get().hydratedProducts };
      (Array.isArray(rows) ? rows : []).forEach((r) => {
        const pid = r.product_id || r.productId;
        if (r.name && pid) {
          hydrated[pid] = {
            id: pid,
            name: r.name,
            price: Number(r.price || 0),
            stock: Number(r.stock ?? 10),
            images: r.image_file_id ? [getMediaUrl(r.image_file_id)] : [],
            seller: { storeName: r.store_name || '' },
          };
        }
      });
      set({ items: mapped, hydratedProducts: hydrated });
    } catch {
      set({ items: [] });
    }
  },

  hydrateCartProducts: async () => {
    const { items, hydratedProducts } = get();
    const missingIds = items
      .map((i) => i.productId)
      .filter((id) => !hydratedProducts[id]);

    if (missingIds.length === 0) return;

    set({ isLoading: true });
    const entries = await Promise.all(
      missingIds.map(async (id) => [id, await getProductById(id)])
    );
    const nextMap = { ...get().hydratedProducts };
    entries.forEach(([id, product]) => {
      if (product) nextMap[id] = product;
    });
    set({ hydratedProducts: nextMap, isLoading: false });
  },

  addItem: (product, quantity = 1) => {
    set((state) => {
      const existing = state.items.find((i) => i.productId === product.id);
      const nextItems = existing
        ? state.items.map((i) =>
            i.productId === product.id
              ? { ...i, quantity: i.quantity + quantity }
              : i
          )
        : [...state.items, { productId: product.id, quantity }];

      return {
        items: nextItems,
        hydratedProducts: {
          ...state.hydratedProducts,
          [product.id]: product,
        },
      };
    });
    if (hasToken()) {
      addToCartApi(product.id, quantity).catch(() => {});
    }
  },

  removeItem: (productId) => {
    set((state) => ({
      items: state.items.filter((i) => i.productId !== productId),
    }));
    if (hasToken()) {
      removeFromCartApi(productId).catch(() => {});
    }
  },

  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    const stock = get().hydratedProducts[productId]?.stock;
    const clamped = stock ? Math.min(quantity, stock) : quantity;
    set((state) => ({
      items: state.items.map((i) =>
        i.productId === productId ? { ...i, quantity: clamped } : i
      ),
    }));
    if (hasToken()) {
      updateCartQuantityApi(productId, clamped).catch(() => {});
    }
  },

  clearCart: (syncServer = false) => {
    set({ items: [] });
    if (syncServer && hasToken()) {
      clearCartApi().catch(() => {});
    }
  },

  getTotalCount: () =>
    get().items.reduce((sum, item) => sum + item.quantity, 0),
}));

if (hasToken()) {
  useCartStore.getState().loadUserCart();
}

export default useCartStore;
