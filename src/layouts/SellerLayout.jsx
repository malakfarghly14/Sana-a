import { useState, useEffect } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Store,
  LogOut,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Wallet,
  Users,
  UserCog,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '../assets/logo/Logo.jsx';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { site } from '../config/site.js';
import { useAuthStore } from '../store/authStore.js';
import { useSellerStore } from '../store/sellerStore.js';
import { formatNumber } from '../utils/formatPrice.js';
import { cn } from '../utils/cn.js';
import { IconButton } from '../components/ui/IconButton.jsx';
import { PageTransition } from '../components/ui/PageTransition.jsx';
import { NotificationsBell } from '../components/sections/seller/NotificationsBell.jsx';
import { DeveloperBadge } from '../components/ui/DeveloperBadge.jsx';

const SELLER_NAV = [
  { id: 'overview', label: 'نظرة عامة', to: '/seller', end: true, icon: LayoutDashboard },
  { id: 'products', label: 'منتجاتي والعروض', to: '/seller/products', icon: Package },
  { id: 'orders', label: 'الطلبات الواردة', to: '/seller/orders', icon: ShoppingBag },
  { id: 'earnings', label: 'الأرباح والعمولات', to: '/seller/earnings', icon: Wallet },
  { id: 'customers', label: 'العملاء', to: '/seller/customers', icon: Users },
  { id: 'profile', label: 'ملف الورشة', to: '/seller/profile', icon: UserCog },
];

export function SellerLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const fetchSellerDashboard = useSellerStore((s) => s.fetchSellerDashboard);
  const navigate = useNavigate();

  const isAuthorized = isAuthenticated && user?.role === 'seller';

  useEffect(() => {
    if (isAuthorized) {
      fetchSellerDashboard();
    }
  }, [isAuthorized, fetchSellerDashboard]);

  if (!isAuthorized) {
    return <Navigate to={routes.PARTNER_LOGIN} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate(routes.PARTNER_LOGIN);
  };

  const renderNavLinks = (onSelect) =>
    SELLER_NAV.map((item) => {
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
              <Store className="w-3.5 h-3.5" />
              <span>{user?.name || ar.pages.sellerDashboard.title}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <NotificationsBell />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-md border border-brand-border px-3 sm:px-3.5 py-2 text-xs font-bold text-brand-danger hover:border-brand-danger hover:bg-brand-dangerBg/40 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden xs:inline sm:inline">
                {ar.sellerPortal.logout}
              </span>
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

          <div className="p-4 m-4 space-y-3">
            <div className="p-4 rounded-lg bg-brand-cream border border-brand-border text-xs">
              <p className="font-extrabold text-brand-dark mb-1">
                نسبة عمولة المنصة
              </p>
              <p className="text-brand-muted">
                {formatNumber(site.commissionRate)}٪ ثابتة على كل طلب مكتمل
              </p>
            </div>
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
            <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-brand-surface shadow-lg flex flex-col justify-between z-10">
              <div>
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
              </div>

              <div className="p-4 m-4 rounded-lg bg-brand-cream border border-brand-border text-xs">
                <p className="font-extrabold text-brand-dark mb-1">
                  نسبة عمولة المنصة
                </p>
                <p className="text-brand-muted">
                  {formatNumber(site.commissionRate)}٪ ثابتة على كل طلب مكتمل
                </p>
              </div>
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

export default SellerLayout;
