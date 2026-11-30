import { api, requestWithFallback } from './api.js';
import { site } from '../config/site.js';
import { mockOrders } from '../mocks/orders.js';

const apiOrigin = site.apiBaseUrl.replace(/\/api\/?$/, '');

function resolveMediaUrl(url) {
  if (!url) return url;
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/api/')) {
    return `${apiOrigin}${url}`;
  }
  return url;
}

function normalizeOrder(order) {
  if (!order) return order;
  return {
    ...order,
    orderNumber: order.orderNumber || order.order_number,
    totalPrice: Number(order.totalPrice ?? order.total_price ?? 0),
    shippingAddress: order.shippingAddress || order.shipping_address || '',
    createdAt: order.createdAt || order.created_at || '',
    itemsCount: Number(order.itemsCount ?? order.items?.length ?? 0),
    thumbnails: (order.thumbnails || []).map(resolveMediaUrl),
  };
}

export async function getMyOrders() {
  const data = await requestWithFallback(
    () => api.get('/orders'),
    () => mockOrders
  );
  return Array.isArray(data) ? data.map(normalizeOrder) : [];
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
