import { useEffect, useState } from 'react';
import { Heart } from 'lucide-react';
import { useWishlistStore } from '../store/wishlistStore.js';
import { getProductById } from '../services/productService.js';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function Wishlist() {
  const items = useWishlistStore((state) => state.items);
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all(items.map((item) => getProductById(item.productId))).then(
      (resolved) => {
        if (active) setProducts(resolved.filter(Boolean));
      }
    );
    return () => {
      active = false;
    };
  }, [items]);

  return (
    <div className="container-app py-10 sm:py-14">
      <SectionHeading
        title={ar.pages.wishlist.title}
        subtitle={ar.pages.wishlist.subtitle}
      />

      {products.length === 0 ? (
        <div className="animate-page-enter">
          <EmptyState
            icon={Heart}
            title={ar.pages.wishlist.emptyTitle}
            subtitle={ar.pages.wishlist.emptySubtitle}
            actionLabel={ar.pages.cart.browseCta}
            actionTo={routes.PRODUCTS}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product, idx) => (
            <div
              key={product.id}
              className="animate-card-in"
              style={{ animationDelay: `${Math.min(idx, 8) * 55}ms` }}
            >
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;
