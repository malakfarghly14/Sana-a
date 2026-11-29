import { api, requestWithFallback } from './api.js';
import { getMediaUrl } from './mediaService.js';
import { mockCategories } from '../mocks/categories.js';

function normalizeCategory(cat) {
  return {
    ...cat,
    image: cat.image || getMediaUrl(cat.image_file_id),
    productCount: cat.productCount ?? cat.product_count ?? 0,
  };
}

export async function getMainCategories() {
  const data = await requestWithFallback(
    () => api.get('/categories'),
    () => mockCategories
  );
  return Array.isArray(data) ? data.map(normalizeCategory) : [];
}

export async function getCategoryBySlug(slug) {
  const categories = await getMainCategories();
  return categories.find((cat) => cat.slug === slug) || null;
}

export default {
  getMainCategories,
  getCategoryBySlug,
};
