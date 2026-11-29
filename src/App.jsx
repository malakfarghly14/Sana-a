import { Suspense } from 'react';
import { BrowserRouter, Routes } from 'react-router-dom';
import { ScrollToTop } from './components/layout/ScrollToTop.jsx';
import { customerRoutes } from './routes/customerRoutes.jsx';
import { artisansRoutes } from './routes/artisansRoutes.jsx';
import { sellerRoutes } from './routes/sellerRoutes.jsx';
import { courierRoutes } from './routes/courierRoutes.jsx';
import { adminRoutes } from './routes/adminRoutes.jsx';
import { ToastViewport } from './components/ui/ToastViewport.jsx';

function PageFallback() {
  return (
    <div className="fixed top-0 inset-x-0 z-50 h-0.5 bg-brand-cream overflow-hidden">
      <div className="h-full w-1/3 bg-brand-primary animate-pulse rounded-pill" />
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Suspense fallback={<PageFallback />}>
        <Routes>
          {customerRoutes}
          {artisansRoutes}
          {sellerRoutes}
          {courierRoutes}
          {adminRoutes}
        </Routes>
      </Suspense>
      <ToastViewport />
    </BrowserRouter>
  );
}

export default App;
