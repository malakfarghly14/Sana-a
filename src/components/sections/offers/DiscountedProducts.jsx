import { useEffect, useState } from 'react';
import { getProducts } from '../../../services/productService.js';
import { routes } from '../../../config/routes.js';
import { ar } from '../../../content/ar.js';
import { SectionHeading } from '../../ui/SectionHeading.jsx';
import { ProductCard } from '../../ui/ProductCard.jsx';
import { ProductCardSkeleton } from '../../ui/Skeleton.jsx';

export function DiscountedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((items) => {
        if (active) {
          setProducts(items.filter((p) => Boolean(p.originalPrice)));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section>
      <SectionHeading
        title={ar.pages.offers.discountedTitle}
        actionLabel={ar.pages.offers.shopOffersCta}
        actionTo={routes.PRODUCTS}
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 animate-page-fade">
          {[1, 2, 3, 4].map((idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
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
    </section>
  );
}

export default DiscountedProducts;
