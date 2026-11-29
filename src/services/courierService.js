import { api, requestWithFallback } from './api.js';

export async function registerCourierApplication(payload) {
  return requestWithFallback(
    () => api.post('/auth/register', { ...payload, role: 'courier' }),
    () => ({
      success: true,
      applicationId: `cur_app_${Date.now()}`,
      status: 'pending',
      ...payload,
    })
  );
}

export async function getCourierOverview() {
  return requestWithFallback(() => api.get('/courier/overview'), () => null);
}

export async function getCourierRequests() {
  return requestWithFallback(() => api.get('/courier/requests'), () => []);
}

export async function respondCourierRequest(orderId, decision) {
  return requestWithFallback(() => api.patch(`/courier/requests/${orderId}`, { decision }), () => ({ success: true }));
}

export async function getCourierShipments() {
  return requestWithFallback(() => api.get('/courier/shipments'), () => []);
}

export async function updateCourierShipmentStatus(orderId, status) {
  return requestWithFallback(() => api.patch(`/courier/shipments/${orderId}/status`, { status }), () => ({ success: true }));
}

export async function getCourierEarnings() {
  return requestWithFallback(() => api.get('/courier/earnings'), () => []);
}

export async function payCourierSettlement(settlementId, paymentMethod, receiptFileId = null) {
  return requestWithFallback(
    () =>
      api.post(`/courier/earnings/${settlementId}/pay`, {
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

export async function updateCourierProfile(payload) {
  return requestWithFallback(() => api.patch('/courier/profile', payload), () => ({ success: true }));
}

export default {
  registerCourierApplication,
  getCourierOverview,
  getCourierRequests,
  respondCourierRequest,
  getCourierShipments,
  updateCourierShipmentStatus,
  getCourierEarnings,
  payCourierSettlement,
  updateCourierProfile,
};
