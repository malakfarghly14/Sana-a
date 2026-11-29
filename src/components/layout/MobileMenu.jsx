import { useEffect } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { X, User } from 'lucide-react';
import { mainNavLinks } from '../../config/navigation.js';
import { routes } from '../../config/routes.js';
import { ar } from '../../content/ar.js';
import { useAuthStore } from '../../store/authStore.js';
import { Logo } from '../../assets/logo/Logo.jsx';
import { IconButton } from '../ui/IconButton.jsx';
import { cn } from '../../utils/cn.js';

export function MobileMenu({ isOpen, onClose }) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div
        className="fixed inset-0 bg-brand-dark/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-brand-surface shadow-lg flex flex-col z-10"
        aria-label={ar.nav.mobileTitle}
      >
        <div className="flex items-center justify-between p-4 border-b border-brand-border">
          <Logo size="sm" variant="dark" />
          <IconButton
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label={ar.common.close}
          >
            <X className="w-5 h-5" />
          </IconButton>
        </div>

        <nav className="flex-1 overflow-y-auto p-4 space-y-1">
          {mainNavLinks.map((link) => (
            <NavLink
              key={link.id}
              to={link.to}
              end={Boolean(link.end)}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'block px-4 py-3 rounded-md text-sm font-semibold transition-colors',
                  isActive
                    ? 'bg-brand-accentSoft text-brand-primary'
                    : 'text-brand-text hover:bg-brand-cream'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-brand-border">
          <Link
            to={isAuthenticated ? routes.ORDERS : routes.LOGIN}
            onClick={onClose}
            className="flex items-center gap-3 px-4 py-3 rounded-md bg-brand-cream text-brand-dark font-semibold text-sm"
          >
            <User className="w-4 h-4 text-brand-primary" />
            <span>
              {isAuthenticated ? ar.header.myAccount : ar.pages.login.title}
            </span>
          </Link>
        </div>
      </aside>
    </div>
  );
}

export default MobileMenu;
