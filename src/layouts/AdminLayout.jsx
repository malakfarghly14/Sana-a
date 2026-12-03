import { useState, useEffect } from 'react';
import { Navigate, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Shield,
  LogOut,
  LayoutDashboard,
  Wallet,
  UserCheck,
  Users,
  Store,
  Images,
  Truck,
  ShoppingBag,
  Tag,
  MessageSquareWarning,
  BellPlus,
  UserCog,
  Menu,
  X,
} from 'lucide-react';
import { Logo } from '../assets/logo/Logo.jsx';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { useAuthStore } from '../store/authStore.js';
import { useAdminStore } from '../store/adminStore.js';
import { formatNumber } from '../utils/formatPrice.js';
import { cn } from '../utils/cn.js';
import { IconButton } from '../components/ui/IconButton.jsx';
import { PageTransition } from '../components/ui/PageTransition.jsx';
import { NotificationsBell } from '../components/sections/seller/NotificationsBell.jsx';
import { DeveloperBadge } from '../components/ui/DeveloperBadge.jsx';

export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuthStore();
  const { sellers, couriers, fetchAdminDashboard } = useAdminStore();
  const navigate = useNavigate();

  const isAuthorized = isAuthenticated && user?.role === 'admin';

  useEffect(() => {
    if (isAuthorized) {
      fetchAdminDashboard();
    }
  }, [isAuthorized, fetchAdminDashboard]);

  if (!isAuthorized) {
    return <Navigate to={routes.PARTNER_LOGIN} replace />;
  }

  const pendingApps =
    sellers.filter((s) => s.status === 'pending').length +
    couriers.filter((c) => c.status === 'pending').length;

  const ADMIN_NAV = [
    { id: 'overview', label: 'نظرة عامة', to: '/admin', end: true, icon: LayoutDashboard },
    { id: 'earnings', label: 'الأرباح والسجلات', to: '/admin/earnings', icon: Wallet },
    { id: 'applications', label: 'طلبات التسجيل', to: '/admin/applications', icon: UserCheck, badge: pendingApps },
    { id: 'customers', label: 'العملاء', to: '/admin/customers', icon: Users },
    { id: 'sellers', label: 'البائعون والورش', to: '/admin/sellers', icon: Store },
    { id: 'products', label: 'صور المنتجات', to: '/admin/products', icon: Images },
    { id: 'couriers', label: 'المندوبون', to: '/admin/couriers', icon: Truck },
    { id: 'orders', label: 'إدارة الطلبات', to: '/admin/orders', icon: ShoppingBag },
    { id: 'offers', label: 'العروض والكوبونات', to: '/admin/offers', icon: Tag },
    { id: 'complaints', label: 'الشكاوى والدعم', to: '/admin/complaints', icon: MessageSquareWarning },
    { id: 'notifications', label: 'إرسال إشعارات', to: '/admin/notifications', icon: BellPlus },
    { id: 'profile', label: 'ملف الأدمن', to: '/admin/profile', icon: UserCog },
  ];

  const handleLogout = () => {
    logout();
    navigate(routes.PARTNER_LOGIN);
  };

  const renderNavLinks = (onSelect) =>
    ADMIN_NAV.map((item) => {
      const Icon = item.icon;
      return (
        <NavLink
          key={item.id}
          to={item.to}
          end={Boolean(item.end)}
          onClick={onSelect}
          className={({ isActive }) =>
            cn(
              'flex items-center justify-between gap-2 px-4 py-2.5 rounded-lg text-sm font-bold whitespace-nowrap transition-colors',
              isActive
                ? 'bg-brand-dark text-brand-textLight shadow-sm'
                : 'text-brand-dark hover:bg-brand-cream'
            )
          }
        >
          <span className="flex items-center gap-2.5">
            <Icon className="w-4 h-4 shrink-0" />
            <span>{item.label}</span>
          </span>
          {item.badge > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-pill bg-brand-primary text-brand-textLight text-[11px] font-bold flex items-center justify-center">
              {formatNumber(item.badge)}
            </span>
          )}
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
              <Shield className="w-3.5 h-3.5" />
              <span>{ar.pages.adminDashboard.title}</span>
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {pendingApps > 0 && (
              <NavLink
                to="/admin/applications"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-pill bg-brand-cream border border-brand-border text-xs font-bold text-brand-dark hover:border-brand-primary transition-colors"
              >
                <UserCheck className="w-3.5 h-3.5 text-brand-primary" />
                <span>طلبات معلّقة: {formatNumber(pendingApps)}</span>
              </NavLink>
            )}

            <NotificationsBell portal="admin" />

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-brand-border bg-brand-cream/70 px-3.5 py-2 text-xs font-bold text-brand-dark hover:bg-brand-danger hover:text-brand-textLight hover:border-brand-danger transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{ar.sellerPortal.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        <aside className="hidden lg:flex w-64 shrink-0 bg-brand-surface border-l border-brand-border flex-col justify-between">
          <nav className="p-4 flex flex-col gap-1 sticky top-[72px]">
            {renderNavLinks()}
          </nav>
          <div className="p-4">
            <DeveloperBadge compact className="w-full justify-center" />
          </div>
        </aside>

        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div
              className="fixed inset-0 bg-brand-dark/50 backdrop-blur-sm"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-brand-surface shadow-lg flex flex-col z-10 overflow-y-auto">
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
              <nav className="p-4 space-y-1">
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

export default AdminLayout;
