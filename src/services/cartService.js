import { api, requestWithFallback } from './api.js';
import { mockInitialCartItems } from '../mocks/orders.js';

export async function getInitialCart() {
  return requestWithFallback(
    () => api.get('/cart'),
    () => mockInitialCartItems
  );
}

export async function addToCartApi(productId, quantity = 1) {
  return requestWithFallback(
    () => api.post('/cart', { productId, quantity }),
    () => ({ success: true })
  );
}

export async function updateCartQuantityApi(productId, quantity) {
  return requestWithFallback(
    () => api.patch(`/cart/${productId}`, { quantity }),
    () => ({ success: true })
  );
}

export async function removeFromCartApi(productId) {
  return requestWithFallback(
    () => api.delete(`/cart/${productId}`),
    () => ({ success: true })
  );
}

export async function clearCartApi() {
  return requestWithFallback(
    () => api.delete('/cart'),
    () => ({ success: true })
  );
}

export async function toggleWishlistApi(productId) {
  return requestWithFallback(
    () => api.post(`/wishlist/${productId}`),
    () => ({ success: true })
  );
}

export async function getCompareApi() {
  return requestWithFallback(
    () => api.get('/compare'),
    () => []
  );
}

export default {
  getInitialCart,
  addToCartApi,
  updateCartQuantityApi,
  removeFromCartApi,
  toggleWishlistApi,
  getCompareApi,
};
