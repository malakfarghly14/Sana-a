import { api, requestWithFallback } from './api.js';
import { getMediaUrl } from './mediaService.js';
import { mockSellers } from '../mocks/sellers.js';

function normalizeSeller(s) {
  if (!s) return null;
  const cityStr = s.city || '';
  const gov = cityStr.includes('،')
    ? cityStr.split('،').pop().trim()
    : cityStr.trim();
  return {
    ...s,
    storeName: s.storeName || s.store_name,
    ownerName: s.ownerName || s.owner_name,
    rating: Number(s.rating ?? 0),
    productsCount: Number(s.productsCount ?? s.products_count ?? 0),
    totalSales: Number(s.totalSales ?? s.total_sales ?? 0),
    logo: s.logo || getMediaUrl(s.logo_file_id),
    contactInfo: s.contactInfo || {
      city: cityStr,
      governorate: gov || undefined,
    },
    sampleImages: Array.isArray(s.sampleImages)
      ? s.sampleImages.map((img) =>
          typeof img === 'string' ? img : getMediaUrl(img.image_file_id)
        )
      : [],
  };
}

export async function getApprovedSellers(limit) {
  const data = await requestWithFallback(
    () => api.get('/sellers'),
    () => {
      const approved = mockSellers.filter((s) => s.status === 'approved');
      return limit ? approved.slice(0, limit) : approved;
    }
  );
  const normalized = Array.isArray(data) ? data.map(normalizeSeller) : [];
  return limit ? normalized.slice(0, limit) : normalized;
}

export async function getSellerById(id) {
  const data = await requestWithFallback(
    () => api.get(`/sellers/${id}`),
    () => mockSellers.find((s) => s.id === id) || null
  );
  return normalizeSeller(data);
}

export async function registerSellerApplication(payload) {
  return requestWithFallback(
    () => api.post('/auth/register', { ...payload, role: 'seller' }),
    () => ({
      success: true,
      applicationId: `sel_app_${Date.now()}`,
      status: 'pending',
      ...payload,
    })
  );
}

export async function getSellerOverview() {
  return requestWithFallback(() => api.get('/seller/overview'), () => null);
}

export async function getSellerProducts() {
  return requestWithFallback(() => api.get('/seller/products'), () => []);
}

export async function createSellerProduct(payload) {
  return requestWithFallback(() => api.post('/seller/products', payload), () => ({ id: `prd_${Date.now()}` }));
}

export async function updateSellerProduct(id, payload) {
  return requestWithFallback(() => api.patch(`/seller/products/${id}`, payload), () => ({ success: true }));
}

export async function deleteSellerProduct(id) {
  return requestWithFallback(() => api.delete(`/seller/products/${id}`), () => ({ success: true }));
}

export async function getSellerOrders() {
  return requestWithFallback(() => api.get('/seller/orders'), () => []);
}

export async function updateSellerOrderStatus(orderId, status) {
  return requestWithFallback(() => api.patch(`/seller/orders/${orderId}/status`, { status }), () => ({ success: true }));
}

export async function getSellerCustomers() {
  return requestWithFallback(() => api.get('/seller/customers'), () => []);
}

export async function getSellerEarnings() {
  return requestWithFallback(() => api.get('/seller/earnings'), () => []);
}

export async function paySellerSettlement(settlementId, paymentMethod, receiptFileId = null) {
  return requestWithFallback(
    () =>
      api.post(`/seller/earnings/${settlementId}/pay`, {
        paymentMethod,
        receiptFileId,
      }),
    () => ({
      id: settlementId,
      status: 'paid',
      payment_method: paymentMethod,
      receipt_file_id: receiptFileId,
    })
  );
}

export async function updateSellerProfile(payload) {
  return requestWithFallback(() => api.patch('/seller/profile', payload), () => ({ success: true }));
}

export default {
  getApprovedSellers,
  getSellerById,
  registerSellerApplication,
  getSellerOverview,
  getSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
  getSellerOrders,
  updateSellerOrderStatus,
  getSellerCustomers,
  getSellerEarnings,
  paySellerSettlement,
  updateSellerProfile,
};
