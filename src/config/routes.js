export const routes = {
  LANDING: '/',
  HOME: '/store',
  PRODUCTS: '/products',
  PRODUCT_DETAILS: '/products/:id',
  CATEGORY: '/category/:slug',
  WORKSHOPS: '/workshops',
  WORKSHOP_DETAILS: '/workshops/:id',
  ARTISANS: '/artisans',
  PARTNER_LOGIN: '/partner-login',
  ABOUT: '/about',
  OFFERS: '/offers',
  CONTACT: '/contact',
  ORDERS: '/orders',
  COMPLAINTS: '/complaints',
  CART: '/cart',
  CHECKOUT: '/checkout',
  WISHLIST: '/wishlist',
  COMPARE: '/compare',
  LOGIN: '/login',
  REGISTER: '/register',
  SELLER_DASHBOARD: '/seller/*',
  COURIER_DASHBOARD: '/courier/*',
  ADMIN_DASHBOARD: '/admin/*',
};

export function buildProductRoute(id) {
  return `/products/${id}`;
}

export function buildCategoryRoute(slug) {
  return `/category/${slug}`;
}

export function buildArtisanRoute(id) {
  return `/workshops/${id}`;
}

export default routes;
