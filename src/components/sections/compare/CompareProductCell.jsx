import { useState } from 'react';
import { Link } from 'react-router-dom';
import { X, Check } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { buildProductRoute } from '../../../config/routes.js';
import { useCartStore } from '../../../store/cartStore.js';
import { formatPrice } from '../../../utils/formatPrice.js';
import { Button } from '../../ui/Button.jsx';

export function CompareProductCell({ product, onRemove }) {
  const [justAdded, setJustAdded] = useState(false);
  const addItem = useCartStore((state) => state.addItem);

  const handleAddToCart = () => {
    addItem(product, 1);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative w-full aspect-[4/4] rounded-lg overflow-hidden bg-brand-cream mb-3">
        <Link to={buildProductRoute(product.id)} className="block w-full h-full">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover"
          />
        </Link>

        <button
          type="button"
          onClick={() => onRemove(product.id)}
          aria-label={ar.pages.compare.removeLabel}
          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-pill bg-brand-surface text-brand-dark hover:text-brand-danger shadow-sm flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <Link
        to={buildProductRoute(product.id)}
        className="text-sm font-extrabold text-brand-dark hover:text-brand-primary transition-colors line-clamp-1 mb-1"
      >
        {product.name}
      </Link>

      <span className="text-xs font-bold text-brand-muted mb-3">
        {formatPrice(product.price)}
      </span>

      <Button
        variant={justAdded ? 'secondary' : 'primary'}
        size="sm"
        onClick={handleAddToCart}
        disabled={product.stock <= 0}
        className="w-full text-xs py-2.5"
      >
        {justAdded ? (
          <>
            <Check className="w-3.5 h-3.5 text-brand-success" />
            <span className="text-brand-success">{ar.common.addedToCart}</span>
          </>
        ) : (
          <span>
            {product.stock > 0 ? ar.common.addToCart : ar.common.outOfStock}
          </span>
        )}
      </Button>
    </div>
  );
}

export default CompareProductCell;
