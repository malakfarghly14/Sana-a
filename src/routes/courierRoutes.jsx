import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { CourierLayout } from '../layouts/CourierLayout.jsx';
import { CourierHome } from '../pages/courier/CourierHome.jsx';

const CourierShipments = lazy(() =>
  import('../pages/courier/CourierShipments.jsx')
);
const CourierEarnings = lazy(() =>
  import('../pages/courier/CourierEarnings.jsx')
);
const CourierProfile = lazy(() =>
  import('../pages/courier/CourierProfile.jsx')
);

export const courierRoutes = (
  <Route path="/courier" element={<CourierLayout />}>
    <Route index element={<CourierHome />} />
    <Route path="shipments" element={<CourierShipments />} />
    <Route path="earnings" element={<CourierEarnings />} />
    <Route path="profile" element={<CourierProfile />} />
    <Route path="*" element={<CourierHome />} />
  </Route>
);

export default courierRoutes;
