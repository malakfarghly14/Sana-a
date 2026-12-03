import { useState, useEffect } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Truck,
  LogOut,
  Home,
  PackageCheck,
  Wallet,
  UserCog,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '../assets/logo/Logo.jsx';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { useAuthStore } from '../store/authStore.js';
import { useCourierStore } from '../store/courierStore.js';
import { cn } from '../utils/cn.js';
import { IconButton } from '../components/ui/IconButton.jsx';
import { PageTransition } from '../components/ui/PageTransition.jsx';
import { NotificationsBell } from '../components/sections/seller/NotificationsBell.jsx';
import { DeveloperBadge } from '../components/ui/DeveloperBadge.jsx';

const COURIER_NAV = [
  { id: 'home', label: ar.courierPortal.nav.home, to: '/courier', end: true, icon: Home },
  { id: 'shipments', label: ar.courierPortal.nav.shipments, to: '/courier/shipments', icon: PackageCheck },
  { id: 'earnings', label: ar.courierPortal.nav.earnings, to: '/courier/earnings', icon: Wallet },
  { id: 'profile', label: ar.courierPortal.nav.profile, to: '/courier/profile', icon: UserCog },
];

export function CourierLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const fetchCourierDashboard = useCourierStore((s) => s.fetchCourierDashboard);
  const navigate = useNavigate();

  const isAuthorized = isAuthenticated && user?.role === 'courier';

  useEffect(() => {
    if (isAuthorized) {
      fetchCourierDashboard();
    }
  }, [isAuthorized, fetchCourierDashboard]);

  if (!isAuthorized) {
    return <Navigate to={routes.PARTNER_LOGIN} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate(routes.PARTNER_LOGIN);
  };

  const renderNavLinks = (onSelect) =>
    COURIER_NAV.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.id}
          to={item.to}
          end={Boolean(item.end)}
          onClick={onSelect}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-2.5 px-4 py-3 rounded-lg text-sm font-bold whitespace-nowrap transition-colors',
              isActive
                ? 'bg-brand-primary text-brand-textLight shadow-sm'
                : 'text-brand-dark hover:bg-brand-cream'
            )
          }
        >
          <Icon className="w-4 h-4 shrink-0" />
          <span>{item.label}</span>
        </NavLink>
      );
    });

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream text-brand-text">
      <header className="bg-brand-surface border-b border-brand-border h-[72px] flex items-center sticky top-0 z-30 px-4 sm:px-6 lg:px-8">
        <div className="w-full flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <IconButton
              variant="ghost"
              size="md"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={ar.common.openMenu}
            >
              <Menu className="w-5 h-5" />
            </IconButton>

            <Logo size="sm" variant="dark" />

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-brand-accentSoft text-brand-primary text-xs font-bold">
              <Truck className="w-3.5 h-3.5" />
              <span>{user?.name || ar.pages.courierDashboard.title}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <NotificationsBell portal="courier" />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-brand-border px-3 sm:px-3.5 py-2 text-xs font-bold text-brand-danger hover:border-brand-danger hover:bg-brand-dangerBg/40 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{ar.courierPortal.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Desktop full-height sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 bg-brand-surface border-l border-brand-border flex-col justify-between">
          <nav className="p-4 flex flex-col gap-1.5 sticky top-[72px]">
            {renderNavLinks()}
          </nav>
          <div className="p-4">
            <DeveloperBadge compact className="w-full justify-center" />
          </div>
        </aside>

        {/* Mobile/Tablet Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-brand-dark/50 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-brand-surface shadow-lg flex flex-col z-10">
              <div className="flex items-center justify-between p-4 border-b border-brand-border">
                <Logo size="sm" variant="dark" />
                <IconButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label={ar.common.close}
                >
                  <X className="w-5 h-5" />
                </IconButton>
              </div>
              <nav className="p-4 space-y-1.5">
                {renderNavLinks(() => setMobileMenuOpen(false))}
              </nav>
            </aside>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto lg:mx-0">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
      </div>
    </div>
  );
}

export default CourierLayout;
