import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { SellerLayout } from '../layouts/SellerLayout.jsx';
import { SellerOverview } from '../pages/seller/SellerOverview.jsx';

const SellerProducts = lazy(() => import('../pages/seller/SellerProducts.jsx'));
const SellerOrders = lazy(() => import('../pages/seller/SellerOrders.jsx'));
const SellerEarnings = lazy(() => import('../pages/seller/SellerEarnings.jsx'));
const SellerCustomers = lazy(() => import('../pages/seller/SellerCustomers.jsx'));
const SellerProfile = lazy(() => import('../pages/seller/SellerProfile.jsx'));

export const sellerRoutes = (
  <Route path="/seller" element={<SellerLayout />}>
    <Route index element={<SellerOverview />} />
    <Route path="products" element={<SellerProducts />} />
    <Route path="orders" element={<SellerOrders />} />
    <Route path="earnings" element={<SellerEarnings />} />
    <Route path="customers" element={<SellerCustomers />} />
    <Route path="profile" element={<SellerProfile />} />
    <Route path="*" element={<SellerOverview />} />
  </Route>
);

export default sellerRoutes;
