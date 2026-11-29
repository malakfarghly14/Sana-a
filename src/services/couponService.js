import { api, requestWithFallback } from './api.js';

const MOCK_COUPONS = {
  SONAA10: { code: 'SONAA10', type: 'percent', value: 10 },
  FIRST20: { code: 'FIRST20', type: 'percent', value: 20 },
  HANDMADE50: { code: 'HANDMADE50', type: 'fixed', value: 50 },
};

export async function getPublicOffers() {
  return requestWithFallback(
    () => api.get('/offers'),
    () => Object.values(MOCK_COUPONS)
  );
}

export async function validateCoupon(rawCode, subtotal) {
  return requestWithFallback(
    async () => {
      const res = await api.post('/coupons/validate', {
        code: rawCode,
        subtotal,
      });
      const d = res.data?.data;
      return {
        data: {
          valid: true,
          discountAmount: d?.discountAmount || 0,
          coupon: d,
        },
      };
    },
    () => {
      const normalized = String(rawCode || '').trim().toUpperCase();
      const coupon = MOCK_COUPONS[normalized];
      if (!coupon) {
        return { valid: false, discountAmount: 0, coupon: null };
      }

      const discountAmount =
        coupon.type === 'percent'
          ? Math.round((subtotal * coupon.value) / 100)
          : Math.min(coupon.value, subtotal);

      return {
        valid: true,
        discountAmount,
        coupon,
      };
    }
  );
}

export default {
  getPublicOffers,
  validateCoupon,
};
