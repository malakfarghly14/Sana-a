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
          <span className="absolute -top-1 -left-1 min-w-[18px] h-[18px] px-1 rounded-pill bg-brand-dark text-brand-textLight text-[10px] font-bold flex items-center justify-center">
            {formatNumber(wishlistCount)}
          </span>
        )}
      </IconButton>
    </Link>
  );
}

export default WishlistButton;
