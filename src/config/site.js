export const site = {
  freeShippingThreshold: 1500,
  currency: 'ج.م',
  locale: 'ar-EG',
  useArabicNumerals: true,
  defaultPageSize: 12,
  maxCompareItems: 4,
  commissionRate: 10,
  setupFee: 0,
  payoutCycleDays: 7,
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  apiTimeoutMs: 10000,
};

export default site;
