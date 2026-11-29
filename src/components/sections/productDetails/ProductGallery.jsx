import { useState } from 'react';
import { Heart } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { useWishlistStore } from '../../../store/wishlistStore.js';
import { cn } from '../../../utils/cn.js';
import { Badge } from '../../ui/Badge.jsx';

export function ProductGallery({ product }) {
  const images = product.images?.length ? product.images : [];
  const [activeIdx, setActiveIdx] = useState(0);
  const toggleWishlist = useWishlistStore((state) => state.toggleWishlist);
  const wishlisted = useWishlistStore((state) =>
    state.items.some((item) => item.productId === product.id)
  );

  return (
    <div className="space-y-3">
      <div className="relative aspect-[4/4] rounded-xl bg-brand-creamDark overflow-hidden border border-brand-border">
        <img
          src={images[activeIdx]}
          alt={product.name}
          className="w-full h-full object-cover"
        />

        {product.category?.name && (
          <div className="absolute top-4 right-4">
            <Badge variant="neutral" className="shadow-sm">
              {product.category.name}
            </Badge>
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={
            wishlisted ? ar.common.removeFromWishlist : ar.common.addToWishlist
          }
          className={cn(
            'absolute top-4 left-4 w-10 h-10 rounded-pill flex items-center justify-center shadow-sm transition-colors cursor-pointer',
            wishlisted
              ? 'bg-brand-primary text-brand-textLight'
              : 'bg-brand-surface text-brand-dark hover:text-brand-primary'
          )}
        >
          <Heart className={cn('w-5 h-5', wishlisted && 'fill-current')} />
        </button>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-4 gap-3">
          {images.map((src, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={cn(
                'aspect-square rounded-md overflow-hidden border-2 transition-colors cursor-pointer',
                activeIdx === idx
                  ? 'border-brand-primary'
                  : 'border-brand-border hover:border-brand-borderDark'
              )}
            >
              <img
                src={src}
                alt={`${product.name} ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductGallery;
