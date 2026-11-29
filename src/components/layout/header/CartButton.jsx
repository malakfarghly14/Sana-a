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
          <span className="absolute -top-1 -left-1 min-w-[20px] h-[20px] px-1 rounded-pill bg-brand-primary text-brand-textLight text-[11px] font-bold flex items-center justify-center shadow-sm">
            {formatNumber(cartCount)}
          </span>
        )}
      </IconButton>
    </Link>
  );
}

export default CartButton;
