import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { Logo } from '../../assets/logo/Logo.jsx';
import { routes } from '../../config/routes.js';
import { ar } from '../../content/ar.js';
import { IconButton } from '../ui/IconButton.jsx';
import { SearchBar } from './SearchBar.jsx';
import { AccountButton } from './header/AccountButton.jsx';
import { WishlistButton } from './header/WishlistButton.jsx';
import { CartButton } from './header/CartButton.jsx';
import { NotificationsBell } from '../sections/seller/NotificationsBell.jsx';
import { useAuthStore } from '../../store/authStore.js';

export function Header({ onOpenMobileMenu }) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const { isAuthenticated, user } = useAuthStore();

  return (
    <header className="bg-brand-surface border-b border-brand-border sticky top-0 z-40">
      <div className="container-app h-[76px] flex items-center justify-between gap-4">
        {/* Right side in RTL: Mobile Menu Button + Logo */}
        <div className="flex items-center gap-3 shrink-0">
          <IconButton
            variant="ghost"
            size="md"
            className="md:hidden"
            onClick={onOpenMobileMenu}
            aria-label={ar.common.openMenu}
          >
            <Menu className="w-5 h-5" />
          </IconButton>

          <Link
            to={routes.HOME}
            className="focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary rounded-md"
          >
            <Logo size="md" variant="dark" />
          </Link>
        </div>

        {/* Center: Search Bar (desktop/tablet) */}
        <div className="hidden md:block flex-1 max-w-lg mx-4">
          <SearchBar />
        </div>

        {/* Left side in RTL: Account + Wishlist + Cart */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <IconButton
            variant="neutral"
            size="md"
            className="md:hidden"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label={ar.header.mobileSearchToggle}
          >
            {mobileSearchOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Search className="w-4 h-4" />
            )}
          </IconButton>

          <AccountButton />
          {isAuthenticated && user?.role === 'customer' && (
            <NotificationsBell portal="customer" />
          )}
          <WishlistButton />
          <CartButton />
        </div>
      </div>

      {mobileSearchOpen && (
        <div className="md:hidden border-t border-brand-border bg-brand-surface px-5 py-3">
          <SearchBar onSearchComplete={() => setMobileSearchOpen(false)} />
        </div>
      )}
    </header>
  );
}

export default Header;
