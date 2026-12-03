import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { AdminLayout } from '../layouts/AdminLayout.jsx';
import { AdminOverview } from '../pages/admin/AdminOverview.jsx';

const AdminApplications = lazy(() =>
  import('../pages/admin/AdminApplications.jsx')
);
const AdminEarnings = lazy(() => import('../pages/admin/AdminEarnings.jsx'));
const AdminCustomers = lazy(() => import('../pages/admin/AdminCustomers.jsx'));
const AdminSellers = lazy(() => import('../pages/admin/AdminSellers.jsx'));
const AdminProducts = lazy(() => import('../pages/admin/AdminProducts.jsx'));
const AdminCouriers = lazy(() => import('../pages/admin/AdminCouriers.jsx'));
const AdminOrders = lazy(() => import('../pages/admin/AdminOrders.jsx'));
const AdminOffers = lazy(() => import('../pages/admin/AdminOffers.jsx'));
const AdminComplaints = lazy(() =>
  import('../pages/admin/AdminComplaints.jsx')
);
const AdminNotifications = lazy(() =>
  import('../pages/admin/AdminNotifications.jsx')
);
const AdminProfile = lazy(() => import('../pages/admin/AdminProfile.jsx'));

export const adminRoutes = (
  <Route path="/admin" element={<AdminLayout />}>
    <Route index element={<AdminOverview />} />
    <Route path="earnings" element={<AdminEarnings />} />
    <Route path="applications" element={<AdminApplications />} />
    <Route path="customers" element={<AdminCustomers />} />
    <Route path="sellers" element={<AdminSellers />} />
    <Route path="products" element={<AdminProducts />} />
    <Route path="couriers" element={<AdminCouriers />} />
    <Route path="orders" element={<AdminOrders />} />
    <Route path="offers" element={<AdminOffers />} />
    <Route path="complaints" element={<AdminComplaints />} />
    <Route path="notifications" element={<AdminNotifications />} />
    <Route path="profile" element={<AdminProfile />} />
    <Route path="*" element={<AdminOverview />} />
  </Route>
);

export default adminRoutes;
