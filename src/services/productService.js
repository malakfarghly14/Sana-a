import { api, requestWithFallback } from './api.js';
import { getMediaUrl } from './mediaService.js';
import { mockProducts } from '../mocks/products.js';
import { mockSellers } from '../mocks/sellers.js';
import { mockCategories } from '../mocks/categories.js';
import { mockReviews } from '../mocks/reviews.js';

function enrichProduct(product) {
  const seller = mockSellers.find((item) => item.id === product.sellerId) || null;
  const category =
    mockCategories.find((item) => item.id === product.categoryId) || null;
  const productReviews = mockReviews.filter(
    (review) => review.productId === product.id
  );
  const averageRating = productReviews.length
    ? Number(
        (
          productReviews.reduce((acc, item) => acc + item.rating, 0) /
          productReviews.length
        ).toFixed(1)
      )
    : 4.8;

  return {
    ...product,
    seller,
    category,
    rating: averageRating,
    reviewsCount: productReviews.length,
  };
}

function normalizeProduct(raw) {
  if (!raw) return null;
  if (Array.isArray(raw.images) && typeof raw.images[0] === 'string' && raw.seller?.storeName) {
    return raw;
  }

  const normalizedImages = Array.isArray(raw.images)
    ? raw.images.map((img) =>
        typeof img === 'string' ? img : getMediaUrl(img.image_file_id)
      ).filter(Boolean)
    : raw.primary_image_file_id
    ? [getMediaUrl(raw.primary_image_file_id)]
    : [];

  return {
    ...raw,
    sellerId: raw.sellerId || raw.seller_id,
    categoryId: raw.categoryId || raw.category_id,
    originalPrice: raw.originalPrice ?? raw.original_price ?? null,
    reviewsCount: raw.reviewsCount ?? raw.reviews_count ?? 0,
    rating: Number(raw.rating || 4.8),
    images: normalizedImages,
    seller: raw.seller || {
      id: raw.seller_id,
      storeName: raw.store_name || '',
      city: raw.seller_city || '',
    },
    category: raw.category || {
      id: raw.category_id,
      name: raw.category_name || '',
      slug: raw.category_slug || '',
    },
  };
}

export async function getProducts(filters = {}) {
  const data = await requestWithFallback(
    () =>
      api.get('/products', {
        params: {
          category: filters.categorySlug,
          categoryIds:
            filters.categoryIds && filters.categoryIds.length > 0
              ? filters.categoryIds.join(',')
              : undefined,
          sellerId: filters.sellerId,
          governorate:
            filters.governorate && filters.governorate !== 'all'
              ? filters.governorate
              : undefined,
          search: filters.query,
          minPrice: filters.minPrice,
          maxPrice: filters.maxPrice,
          inStockOnly: filters.inStockOnly ? 'true' : undefined,
          sortBy: filters.sortBy,
          limit: filters.limit,
        },
      }),
    () => {
      let items = mockProducts
        .filter((p) => p.status === 'active' && p.approvalStatus === 'approved')
        .map(enrichProduct);

      if (filters.categorySlug) {
        items = items.filter((p) => p.category?.slug === filters.categorySlug);
      }
      if (filters.sellerId) {
        items = items.filter((p) => p.sellerId === filters.sellerId);
      }
      if (filters.categoryIds && filters.categoryIds.length > 0) {
        items = items.filter((p) => filters.categoryIds.includes(p.categoryId));
      }
      if (typeof filters.minPrice === 'number') {
        items = items.filter((p) => p.price >= filters.minPrice);
      }
      if (typeof filters.maxPrice === 'number') {
        items = items.filter((p) => p.price <= filters.maxPrice);
      }
      if (filters.inStockOnly) {
        items = items.filter((p) => p.stock > 0);
      }
      if (filters.query) {
        const q = filters.query.trim().toLowerCase();
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.seller?.storeName.toLowerCase().includes(q)
        );
      }

      if (filters.sortBy === 'priceAsc') {
        items.sort((a, b) => a.price - b.price);
      } else if (filters.sortBy === 'priceDesc') {
        items.sort((a, b) => b.price - a.price);
      } else if (filters.sortBy === 'rating') {
        items.sort((a, b) => b.rating - a.rating);
      }

      if (filters.limit) {
        items = items.slice(0, filters.limit);
      }
      return items;
    }
  );
  return Array.isArray(data) ? data.map(normalizeProduct) : [];
}

export async function getProductById(id) {
  const data = await requestWithFallback(
    () => api.get(`/products/${id}`),
    () => {
      const found = mockProducts.find((p) => p.id === id);
      return found ? enrichProduct(found) : null;
    }
  );
  return normalizeProduct(data);
}

export async function getReviewsByProductId(productId) {
  return requestWithFallback(
    async () => {
      const res = await api.get(`/products/${productId}`);
      return { data: res.data?.data?.reviews || [] };
    },
    () => mockReviews.filter((r) => r.productId === productId)
  );
}

export async function addProductReview(productId, payload) {
  return requestWithFallback(
    () => api.post(`/products/${productId}/reviews`, payload),
    () => ({ id: `rev_${Date.now()}`, productId, ...payload })
  );
}

export default {
  getProducts,
  getProductById,
  getReviewsByProductId,
};
