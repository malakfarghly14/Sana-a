import { lazy } from 'react';
import { Route } from 'react-router-dom';
import { routes } from '../config/routes.js';
import { ArtisansLayout } from '../components/layout/ArtisansLayout.jsx';

const ArtisansLanding = lazy(() =>
  import('../pages/artisans/ArtisansLanding.jsx')
);
const PartnerLogin = lazy(() => import('../pages/PartnerLogin.jsx'));
const About = lazy(() => import('../pages/About.jsx'));

export const artisansRoutes = (
  <Route element={<ArtisansLayout />}>
    <Route path={routes.LANDING} element={<ArtisansLanding />} />
    <Route path={routes.ARTISANS} element={<ArtisansLanding />} />
    <Route path={routes.PARTNER_LOGIN} element={<PartnerLogin />} />
    <Route path={routes.ABOUT} element={<About />} />
  </Route>
);

export default artisansRoutes;
