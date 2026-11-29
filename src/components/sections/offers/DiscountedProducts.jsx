import { useEffect, useState } from 'react';
import { getProducts } from '../../../services/productService.js';
import { routes } from '../../../config/routes.js';
import { ar } from '../../../content/ar.js';
import { SectionHeading } from '../../ui/SectionHeading.jsx';
import { ProductCard } from '../../ui/ProductCard.jsx';
import { Skeleton } from '../../ui/Skeleton.jsx';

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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((idx) => (
            <Skeleton key={idx} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default DiscountedProducts;
