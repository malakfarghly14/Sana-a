import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Check, Scale } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { buildProductRoute, routes } from '../../config/routes.js';
import { useCartStore } from '../../store/cartStore.js';
import { useWishlistStore } from '../../store/wishlistStore.js';
import { useCompareStore } from '../../store/compareStore.js';
import { useToastStore } from '../../store/toastStore.js';
import { formatPrice } from '../../utils/formatPrice.js';
import { cn } from '../../utils/cn.js';
import { Badge } from './Badge.jsx';
import { Rating } from './Rating.jsx';
import { Price } from './Price.jsx';
import { Button } from './Button.jsx';

export function ProductCard({ product }) {
  const [justAdded, setJustAdded] = useState(false);
  const [heartBumping, setHeartBumping] = useState(false);
  const addItem = useCartStore((state) => state.addItem);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const addToCompare = useCompareStore((state) => state.addToCompare);
  const removeFromCompare = useCompareStore((state) => state.removeFromCompare);
  const inCompare = useCompareStore((state) =>
    state.productIds.includes(product.id)
  );
  const showToast = useToastStore((state) => state.showToast);
  const wishlisted = useWishlistStore((state) =>
    state.items.some((item) => item.productId === product.id)
  );

  const handleAddToCart = () => {
    addItem(product, 1);
    setJustAdded(true);
    showToast({
      title: `تمت إضافة "${product.name}" إلى السلة`,
      actionLabel: 'عرض السلة',
      actionTo: routes.CART,
      variant: 'success',
    });
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleToggleWishlist = () => {
    const nextState = !wishlisted;
    toggleWishlist(product.id);
    setHeartBumping(true);
    showToast({
      title: nextState
        ? `تمت إضافة "${product.name}" إلى المفضلة`
        : `تمت إزالة "${product.name}" من المفضلة`,
      actionLabel: nextState ? 'المفضلة' : undefined,
      actionTo: nextState ? routes.WISHLIST : undefined,
      variant: 'heart',
    });
    setTimeout(() => setHeartBumping(false), 380);
  };

  const handleToggleCompare = () => {
    if (inCompare) {
      removeFromCompare(product.id);
      showToast({
        title: `تمت إزالة "${product.name}" من المقارنة`,
      });
    } else {
      addToCompare(product.id);
      showToast({
        title: `تمت إضافة "${product.name}" للمقارنة`,
        actionLabel: 'عرض المقارنة',
        actionTo: routes.COMPARE,
      });
    }
  };

  return (
    <article className="flex flex-col h-full group transition-transform duration-300 ease-out hover:-translate-y-1">
      <div className="relative aspect-[4/4] rounded-xl bg-brand-creamDark overflow-hidden mb-3 shadow-sm group-hover:shadow-md transition-shadow duration-300">
        <Link to={buildProductRoute(product.id)} className="block w-full h-full">
          <img
            src={product.images?.[0]}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-dark/25 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </Link>

        {product.category?.name && (
          <div className="absolute top-3 right-3">
            <Badge
              variant="neutral"
              className="bg-brand-surface/95 backdrop-blur-sm border-none shadow-sm"
            >
              {product.category.name}
            </Badge>
          </div>
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={
            wishlisted ? ar.common.removeFromWishlist : ar.common.addToWishlist
          }
          className={cn(
            'absolute top-3 left-3 w-9 h-9 rounded-pill flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
            heartBumping && 'animate-heart-pop',
            wishlisted
              ? 'bg-brand-primary text-brand-textLight'
              : 'bg-brand-surface/95 text-brand-dark hover:text-brand-primary hover:scale-105'
          )}
        >
          <Heart className={cn('w-4 h-4', wishlisted && 'fill-current')} />
        </button>

        <button
          type="button"
          onClick={handleToggleCompare}
          aria-label="إضافة للمقارنة"
          title={inCompare ? 'إزالة من المقارنة' : 'إضافة للمقارنة'}
          className={cn(
            'absolute top-14 left-3 w-9 h-9 rounded-pill flex items-center justify-center transition-all duration-200 shadow-sm cursor-pointer active:scale-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary',
            inCompare
              ? 'bg-brand-dark text-brand-textLight'
              : 'bg-brand-surface/95 text-brand-dark hover:text-brand-primary hover:scale-105'
          )}
        >
          <Scale className="w-4 h-4" />
        </button>

        {/* Quick add-to-cart bar on hover (always accessible on mobile) */}
        <div className="absolute inset-x-3 bottom-3 opacity-100 sm:opacity-0 sm:translate-y-2.5 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300 ease-out">
          <Button
            variant={justAdded ? 'secondary' : 'primary'}
            size="sm"
            onClick={handleAddToCart}
            disabled={product.stock <= 0}
            className="w-full text-xs shadow-md"
          >
            {justAdded ? (
              <>
                <Check className="w-3.5 h-3.5 text-brand-success" />
                <span className="text-brand-success">{ar.common.addedToCart}</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>
                  {product.stock > 0 ? ar.common.addToCart : ar.common.outOfStock}
                </span>
              </>
            )}
          </Button>
        </div>
      </div>

      <div className="flex flex-col flex-1 px-0.5">
        <span className="text-xs font-bold text-brand-primary mb-1 truncate">
          {product.seller?.storeName}
        </span>

        <Link
          to={buildProductRoute(product.id)}
          className="text-base font-extrabold text-brand-dark hover:text-brand-primary transition-colors line-clamp-2 mb-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <Price amount={product.price} size="md" />
            {product.originalPrice && (
              <span className="text-xs text-brand-muted line-through">
                {formatPrice(product.originalPrice, { showCurrency: false })}
              </span>
            )}
          </div>
          <Rating value={product.rating} />
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
