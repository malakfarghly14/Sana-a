import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Package, Heart, ChevronDown, MessageSquareWarning } from 'lucide-react';
import { routes } from '../../../config/routes.js';
import { ar } from '../../../content/ar.js';
import { useAuthStore } from '../../../store/authStore.js';

export function AccountButton() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return undefined;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (!isAuthenticated) {
    return (
      <Link
        to={routes.LOGIN}
        className="hidden sm:flex items-center gap-2.5 pl-2 py-1 rounded-pill hover:bg-brand-cream transition-colors"
      >
        <span className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
          <User className="w-5 h-5" />
        </span>
        <span className="flex flex-col text-right leading-tight">
          <span className="text-[11px] text-brand-muted">
            {ar.pages.login.title}
          </span>
          <span className="text-sm font-bold text-brand-dark">
            {ar.header.myAccount}
          </span>
        </span>
      </Link>
    );
  }

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate(routes.LOGIN);
  };

  return (
    <div ref={menuRef} className="relative hidden sm:block">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex items-center gap-2.5 pl-3 py-1 rounded-pill hover:bg-brand-cream transition-colors cursor-pointer"
      >
        <span className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
          <User className="w-5 h-5" />
        </span>
        <span className="flex flex-col text-right leading-tight">
          <span className="text-[11px] text-brand-muted">
            {`${ar.header.greetingPrefix} ${user?.name}`}
          </span>
          <span className="text-sm font-bold text-brand-dark">
            {ar.header.myAccount}
          </span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-brand-muted transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-52 rounded-xl bg-brand-surface border border-brand-border shadow-xl py-2 z-50 animate-modal-panel">
          <Link
            to={routes.ORDERS}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-dark hover:bg-brand-cream transition-colors"
          >
            <Package className="w-4 h-4 text-brand-primary" />
            <span>طلباتي وحسابي</span>
          </Link>

          <Link
            to={routes.WISHLIST}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-dark hover:bg-brand-cream transition-colors"
          >
            <Heart className="w-4 h-4 text-brand-primary" />
            <span>المفضلة</span>
          </Link>

          <Link
            to={routes.COMPLAINTS}
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-dark hover:bg-brand-cream transition-colors"
          >
            <MessageSquareWarning className="w-4 h-4 text-brand-primary" />
            <span>شكاواي</span>
          </Link>

          <div className="my-1 border-t border-brand-border" />

          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-bold text-brand-danger hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      )}
    </div>
  );
}

export default AccountButton;
