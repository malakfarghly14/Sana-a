import { api, requestWithFallback } from './api.js';
import { mockOrders } from '../mocks/orders.js';

export async function getMyOrders() {
  return requestWithFallback(
    () => api.get('/orders'),
    () => mockOrders
  );
}

export async function getOrderById(id) {
  return requestWithFallback(
    () => api.get(`/orders/${id}`),
    () => mockOrders.find((o) => o.id === id) || null
  );
}

export async function createOrder(payload) {
  return requestWithFallback(
    () => api.post('/orders', payload),
    () => ({
      id: `ord_${Date.now()}`,
      orderNumber: `#SNA-${String(Date.now()).slice(-4)}`,
      ...payload,
    })
  );
}

export default {
  getMyOrders,
  getOrderById,
  createOrder,
};
