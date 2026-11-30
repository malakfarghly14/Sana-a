import { Suspense } from 'react';
import { BrowserRouter, Routes } from 'react-router-dom';
import { ScrollToTop } from './components/layout/ScrollToTop.jsx';
import { customerRoutes } from './routes/customerRoutes.jsx';
import { artisansRoutes } from './routes/artisansRoutes.jsx';
import { sellerRoutes } from './routes/sellerRoutes.jsx';
import { courierRoutes } from './routes/courierRoutes.jsx';
import { adminRoutes } from './routes/adminRoutes.jsx';
import { ToastViewport } from './components/ui/ToastViewport.jsx';
import { TopLoadingBar } from './components/ui/TopLoadingBar.jsx';
import { PageFallback } from './components/ui/PageFallback.jsx';
import { RouteErrorBoundary } from './components/ui/RouteErrorBoundary.jsx';

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <TopLoadingBar />
      <RouteErrorBoundary>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            {customerRoutes}
            {artisansRoutes}
            {sellerRoutes}
            {courierRoutes}
            {adminRoutes}
          </Routes>
        </Suspense>
      </RouteErrorBoundary>
      <ToastViewport />
    </BrowserRouter>
  );
}

export default App;
