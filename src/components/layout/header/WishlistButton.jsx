import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { routes } from '../../../config/routes.js';
import { ar } from '../../../content/ar.js';
import { useWishlistStore } from '../../../store/wishlistStore.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { IconButton } from '../../ui/IconButton.jsx';

export function WishlistButton() {
  const wishlistCount = useWishlistStore((state) => state.items.length);

  return (
    <Link to={routes.WISHLIST} aria-label={ar.header.wishlistLabel}>
      <IconButton
        variant="surface"
        size="md"
        aria-label={ar.header.wishlistLabel}
      >
        <Heart className="w-4 h-4" />
        {wishlistCount > 0 && (
          <span
            key={wishlistCount}
            className="absolute -top-1.5 -left-1.5 min-w-[20px] h-[20px] px-1 rounded-pill bg-brand-dark text-brand-textLight text-[11px] font-bold leading-none flex items-center justify-center shadow-sm ring-2 ring-brand-surface animate-badge-bump"
          >
            {formatNumber(wishlistCount)}
          </span>
        )}
      </IconButton>
    </Link>
  );
}

export default WishlistButton;
