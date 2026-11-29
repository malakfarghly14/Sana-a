const isLocalhost =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

const defaultApiBaseUrl = isLocalhost
  ? 'http://localhost:5000/api'
  : 'https://son3aback.vercel.app/api';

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
  apiBaseUrl: import.meta.env.VITE_API_URL || defaultApiBaseUrl,
  apiTimeoutMs: 10000,
};

export default site;
