import { site } from '../config/site.js';

const ARABIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

export function toArabicNumerals(value) {
  return String(value).replace(/\d/g, (digit) => ARABIC_DIGITS[Number(digit)]);
}

export function formatNumber(value) {
  const numeric = Number(value) || 0;
  const formatted = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(numeric);

  return site.useArabicNumerals ? toArabicNumerals(formatted) : formatted;
}

export function formatPrice(amount, { showCurrency = true } = {}) {
  const formatted = formatNumber(amount);
  return showCurrency ? `${formatted} ${site.currency}` : formatted;
}

export default formatPrice;
