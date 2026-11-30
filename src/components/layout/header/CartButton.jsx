import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { routes } from '../../../config/routes.js';
import { ar } from '../../../content/ar.js';
import { useCartStore } from '../../../store/cartStore.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { IconButton } from '../../ui/IconButton.jsx';

export function CartButton() {
  const cartCount = useCartStore((state) =>
    state.items.reduce((sum, item) => sum + item.quantity, 0)
  );

  return (
    <Link to={routes.CART} aria-label={ar.header.cartLabel}>
      <IconButton variant="surface" size="md" aria-label={ar.header.cartLabel}>
        <ShoppingBag className="w-4 h-4" />
        {cartCount > 0 && (
          <span
            key={cartCount}
            className="absolute -top-1.5 -left-1.5 min-w-[20px] h-[20px] px-1 rounded-pill bg-brand-primary text-brand-textLight text-[11px] font-bold leading-none flex items-center justify-center shadow-sm ring-2 ring-brand-surface animate-badge-bump"
          >
            {formatNumber(cartCount)}
          </span>
        )}
      </IconButton>
    </Link>
  );
}

export default CartButton;
