import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { routes } from '../config/routes.js';
import { CustomerLayout } from '../layouts/CustomerLayout.jsx';

const Home = lazy(() => import('../pages/Home.jsx'));
const Products = lazy(() => import('../pages/Products.jsx'));
const ProductDetails = lazy(() => import('../pages/ProductDetails.jsx'));
const Category = lazy(() => import('../pages/Category.jsx'));
const Artisans = lazy(() => import('../pages/Artisans.jsx'));
const ArtisanDetails = lazy(() => import('../pages/ArtisanDetails.jsx'));
const Offers = lazy(() => import('../pages/Offers.jsx'));
const Contact = lazy(() => import('../pages/Contact.jsx'));
const Orders = lazy(() => import('../pages/Orders.jsx'));
const Cart = lazy(() => import('../pages/Cart.jsx'));
const Checkout = lazy(() => import('../pages/Checkout.jsx'));
const Wishlist = lazy(() => import('../pages/Wishlist.jsx'));
const Compare = lazy(() => import('../pages/Compare.jsx'));
const Auth = lazy(() => import('../pages/Auth.jsx'));
const Complaints = lazy(() => import('../pages/Complaints.jsx'));
const SwaggerDocs = lazy(() => import('../pages/SwaggerDocs.jsx'));

export const customerRoutes = (
  <Route element={<CustomerLayout />}>
    <Route path={routes.HOME} element={<Home />} />
    <Route path={routes.PRODUCTS} element={<Products />} />
    <Route path={routes.PRODUCT_DETAILS} element={<ProductDetails />} />
    <Route path={routes.CATEGORY} element={<Category />} />
    <Route path={routes.WORKSHOPS} element={<Artisans />} />
    <Route path={routes.WORKSHOP_DETAILS} element={<ArtisanDetails />} />
    <Route path={routes.OFFERS} element={<Offers />} />
    <Route path={routes.CONTACT} element={<Contact />} />
    <Route path={routes.ORDERS} element={<Orders />} />
    <Route path={routes.COMPLAINTS} element={<Complaints />} />
    <Route path={routes.CART} element={<Cart />} />
    <Route path={routes.CHECKOUT} element={<Checkout />} />
    <Route path={routes.WISHLIST} element={<Wishlist />} />
    <Route path={routes.COMPARE} element={<Compare />} />
    <Route path={routes.LOGIN} element={<Auth mode="login" />} />
    <Route path={routes.REGISTER} element={<Auth mode="register" />} />
    <Route path="/swagger" element={<SwaggerDocs />} />
    <Route path="/api-docs" element={<SwaggerDocs />} />
  </Route>
);

export default customerRoutes;
