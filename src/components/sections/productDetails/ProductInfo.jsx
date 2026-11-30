import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Check, Scale, Store, Plus, Minus } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { buildArtisanRoute } from '../../../config/routes.js';
import { useCartStore } from '../../../store/cartStore.js';
import { useCompareStore } from '../../../store/compareStore.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { Badge } from '../../ui/Badge.jsx';
import { Rating } from '../../ui/Rating.jsx';
import { Price } from '../../ui/Price.jsx';
import { Button } from '../../ui/Button.jsx';

export function ProductInfo({ product }) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const addItem = useCartStore((state) => state.addItem);
  const { productIds, addToCompare, removeFromCompare } = useCompareStore();
  const inCompare = productIds.includes(product.id);
  const copy = ar.pages.productDetails;

  const stockBadge =
    product.stock <= 0
      ? { variant: 'danger', label: ar.common.outOfStock }
      : product.stock <= 2
      ? { variant: 'warning', label: ar.pages.compare.availability.lowStock }
      : { variant: 'success', label: ar.pages.compare.availability.inStock };

  const handleAddToCart = () => {
    addItem(product, quantity);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const handleCompareToggle = () => {
    if (inCompare) {
      removeFromCompare(product.id);
    } else {
      addToCompare(product.id);
    }
  };

  return (
    <div className="flex flex-col">
      {product.seller && (
        <Link
          to={buildArtisanRoute(product.seller.id)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:underline mb-2 w-fit"
        >
          <Store className="w-3.5 h-3.5" />
          <span>
            {copy.artisanLabel} {product.seller.storeName}
          </span>
        </Link>
      )}

      <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark mb-3">
        {product.name}
      </h1>

      <div className="flex flex-wrap items-center gap-4 mb-5">
        <Rating value={product.rating} count={product.reviewsCount} />
        <Badge variant={stockBadge.variant} dot>
          {stockBadge.label}
        </Badge>
      </div>

      <div className="mb-5 pb-5 border-b border-brand-border">
        <Price amount={product.price} size="lg" className="text-2xl" />
      </div>

      <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed mb-6">
        {product.description}
      </p>

      {/* Specifications */}
      <div className="rounded-lg bg-brand-surface border border-brand-border p-4 mb-6">
        <h2 className="text-xs font-extrabold text-brand-dark mb-3">
          {copy.specsTitle}
        </h2>
        <div className="grid grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-brand-muted block mb-0.5">
              {copy.materialLabel}
            </span>
            <span className="font-bold text-brand-dark">
              {product.material || '—'}
            </span>
          </div>
          <div>
            <span className="text-brand-muted block mb-0.5">
              {copy.dimensionsLabel}
            </span>
            <span className="font-bold text-brand-dark">
              {product.dimensions || '—'}
            </span>
          </div>
          <div>
            <span className="text-brand-muted block mb-0.5">
              {copy.categoryLabel}
            </span>
            <span className="font-bold text-brand-dark">
              {product.category?.name || '—'}
            </span>
          </div>
        </div>
      </div>

      {/* Quantity + Add to cart + Compare */}
      <div className="flex flex-wrap items-center gap-3">
        <div dir="ltr" className="inline-flex items-center rounded-lg border border-brand-border bg-brand-surface px-1 py-1">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            className="p-2 text-brand-dark hover:text-brand-primary cursor-pointer"
            aria-label="تقليل الكمية"
          >
            <Minus className="w-4 h-4" />
          </button>
          <span className="px-4 text-sm font-extrabold text-brand-dark">
            {formatNumber(quantity)}
          </span>
          <button
            type="button"
            onClick={() =>
              setQuantity((q) => Math.min(Math.max(1, product.stock), q + 1))
            }
            className="p-2 text-brand-dark hover:text-brand-primary cursor-pointer"
            aria-label="زيادة الكمية"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <Button
          variant={justAdded ? 'secondary' : 'primary'}
          size="lg"
          disabled={product.stock <= 0}
          onClick={handleAddToCart}
          className="flex-1 min-w-[180px]"
        >
          {justAdded ? (
            <>
              <Check className="w-4 h-4 text-brand-success" />
              <span className="text-brand-success">{ar.common.addedToCart}</span>
            </>
          ) : (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>
                {product.stock > 0 ? ar.common.addToCart : ar.common.outOfStock}
              </span>
            </>
          )}
        </Button>

        <Button
          variant="secondary"
          size="lg"
          onClick={handleCompareToggle}
          className="px-4"
        >
          <Scale className="w-4 h-4 text-brand-primary" />
          <span className="text-xs">
            {inCompare ? copy.inCompare : copy.addToCompare}
          </span>
        </Button>
      </div>
    </div>
  );
}

export default ProductInfo;
