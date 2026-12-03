import { api, requestWithFallback } from './api.js';

export const adminService = {
  getOverview: () => requestWithFallback(() => api.get('/admin/overview'), () => null),

  getApplications: () => requestWithFallback(() => api.get('/admin/applications'), () => null),
  decideApplication: (type, id, status) =>
    requestWithFallback(() => api.patch(`/admin/applications/${type}/${id}`, { status }), () => ({ success: true })),

  getCustomers: () => requestWithFallback(() => api.get('/admin/customers'), () => []),
  toggleCustomerBlock: (id) =>
    requestWithFallback(() => api.patch(`/admin/customers/${id}/block`), () => ({ success: true })),

  getSellers: () => requestWithFallback(() => api.get('/admin/sellers'), () => []),
  updateSellerStatus: (id, status) =>
    requestWithFallback(() => api.patch(`/admin/sellers/${id}/status`, { status }), () => ({ success: true })),

  getCouriers: () => requestWithFallback(() => api.get('/admin/couriers'), () => []),
  updateCourierStatus: (id, status) =>
    requestWithFallback(() => api.patch(`/admin/couriers/${id}/status`, { status }), () => ({ success: true })),

  getOrders: () => requestWithFallback(() => api.get('/admin/orders'), () => []),
  updateOrderStatus: (id, status) =>
    requestWithFallback(() => api.patch(`/admin/orders/${id}/status`, { status }), () => ({ success: true })),

  getOffers: () => requestWithFallback(() => api.get('/admin/offers'), () => []),
  createOffer: (payload) =>
    requestWithFallback(() => api.post('/admin/offers', payload), () => ({ id: `off_${Date.now()}` })),
  toggleOffer: (id) =>
    requestWithFallback(() => api.patch(`/admin/offers/${id}/toggle`), () => ({ success: true })),
  deleteOffer: (id) =>
    requestWithFallback(() => api.delete(`/admin/offers/${id}`), () => ({ success: true })),

  getEarnings: () => requestWithFallback(() => api.get('/admin/earnings'), () => null),
  markSellerSettlementPaid: (id, paymentMethod) =>
    requestWithFallback(() => api.patch(`/admin/settlements/sellers/${id}/pay`, { paymentMethod }), () => ({ success: true })),
  markCourierSettlementPaid: (id, paymentMethod) =>
    requestWithFallback(() => api.patch(`/admin/settlements/couriers/${id}/pay`, { paymentMethod }), () => ({ success: true })),

  getComplaints: () => requestWithFallback(() => api.get('/admin/complaints'), () => []),
  updateComplaint: (id, payload) =>
    requestWithFallback(() => api.patch(`/admin/complaints/${id}`, payload), () => ({ success: true })),

  getBroadcasts: () => requestWithFallback(() => api.get('/admin/broadcasts'), () => []),
  sendBroadcast: (payload) =>
    requestWithFallback(() => api.post('/admin/broadcasts', payload), () => ({ id: `snt_${Date.now()}` })),

  getProducts: () => requestWithFallback(() => api.get('/admin/products'), () => []),
  updateProductImages: (id, imageFileIds) =>
    requestWithFallback(() => api.patch(`/admin/products/${id}/images`, { imageFileIds }), () => ({ success: true })),

  // Head Admin Only
  getTeam: () => requestWithFallback(() => api.get('/admin/team'), () => []),
  createAdmin: (payload) =>
    requestWithFallback(() => api.post('/admin/team', payload), () => ({ id: `adm_${Date.now()}` })),
  toggleAdminStatus: (id) =>
    requestWithFallback(() => api.patch(`/admin/team/${id}/toggle`), () => ({ success: true })),
  deleteAdmin: (id) =>
    requestWithFallback(() => api.delete(`/admin/team/${id}`), () => ({ success: true })),
};

export default adminService;
