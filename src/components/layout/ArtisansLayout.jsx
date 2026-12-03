import { Suspense } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Logo } from '../../assets/logo/Logo.jsx';
import { routes } from '../../config/routes.js';
import { artisansNav } from '../../config/navigation.js';
import { brand } from '../../config/brand.js';
import { ar } from '../../content/ar.js';
import { Button } from '../ui/Button.jsx';
import { PageTransition } from '../ui/PageTransition.jsx';
import { PageFallback } from '../ui/PageFallback.jsx';
import { RouteErrorBoundary } from '../ui/RouteErrorBoundary.jsx';
import { DeveloperBadge } from '../ui/DeveloperBadge.jsx';

export function ArtisansLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-text">
      {/* Minimal Artisans Portal Header */}
      <header className="bg-brand-surface border-b border-brand-border sticky top-0 z-40">
        <div className="container-app h-[76px] flex items-center justify-between gap-4">
          <Link to={routes.LANDING} className="shrink-0">
            <Logo size="md" variant="dark" />
          </Link>

          <nav
            aria-label="تنقل بوابة الصنّاع"
            className="hidden lg:flex items-center gap-6"
          >
            {artisansNav.map((item) =>
              item.to ? (
                <Link
                  key={item.id}
                  to={item.to}
                  className="text-sm font-bold text-brand-textSecondary hover:text-brand-primary transition-colors"
                >
                  {item.label}
                </Link>
              ) : (
                <a
                  key={item.id}
                  href={item.href}
                  className="text-sm font-bold text-brand-textSecondary hover:text-brand-primary transition-colors"
                >
                  {item.label}
                </a>
              )
            )}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <Link to={routes.PARTNER_LOGIN}>
              <Button variant="ghost" size="sm" className="text-xs sm:text-sm">
                {ar.artisans.sellerLogin.tabLogin}
              </Button>
            </Link>
            <Link to={routes.HOME}>
              <Button variant="outline" size="sm" className="text-xs sm:text-sm">
                {ar.artisans.header.enterStoreCta}
              </Button>
            </Link>
            <a href="/#join-form">
              <Button variant="primary" size="sm" className="text-xs sm:text-sm">
                {ar.artisans.header.registerCta}
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <PageTransition>
          <RouteErrorBoundary>
            <Suspense fallback={<PageFallback inline />}>
              <Outlet />
            </Suspense>
          </RouteErrorBoundary>
        </PageTransition>
      </main>

      {/* Dedicated Minimal Artisans Footer */}
      <footer className="bg-brand-dark text-brand-textLight py-10 border-t border-brand-darkSoft">
        <div className="container-app flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-right">
            <Logo size="sm" variant="light" />
            <p className="text-xs text-brand-cream/75 max-w-xs">
              {brand.taglineAr}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-bold text-brand-cream/85">
            <Link
              to={routes.HOME}
              className="hover:text-brand-accent transition-colors"
            >
              {ar.artisans.footer.backToStore}
            </Link>
            <Link
              to={routes.ABOUT}
              className="hover:text-brand-accent transition-colors"
            >
              {ar.artisans.footer.aboutLink}
            </Link>
            <DeveloperBadge compact />
            <span className="text-brand-cream/55">
              © {brand.copyrightYear} {brand.nameAr}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default ArtisansLayout;
