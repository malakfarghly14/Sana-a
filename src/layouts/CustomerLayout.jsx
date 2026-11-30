import { Suspense, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from '../components/layout/Header.jsx';
import { NavBar } from '../components/layout/NavBar.jsx';
import { MobileMenu } from '../components/layout/MobileMenu.jsx';
import { Footer } from '../components/layout/Footer.jsx';
import { FloatingActionButton } from '../components/layout/FloatingActionButton.jsx';
import { PageTransition } from '../components/ui/PageTransition.jsx';
import { PageFallback } from '../components/ui/PageFallback.jsx';
import { RouteErrorBoundary } from '../components/ui/RouteErrorBoundary.jsx';

export function CustomerLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-text">
      <Header onOpenMobileMenu={() => setMobileMenuOpen(true)} />
      <NavBar />
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <main className="flex-1">
        <PageTransition>
          <RouteErrorBoundary>
            <Suspense fallback={<PageFallback inline />}>
              <Outlet />
            </Suspense>
          </RouteErrorBoundary>
        </PageTransition>
      </main>

      <Footer />
      <FloatingActionButton />
    </div>
  );
}

export default CustomerLayout;
