import { useEffect, useState } from 'react';
import { getProducts } from '../../services/productService.js';
import { routes } from '../../config/routes.js';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../ui/SectionHeading.jsx';
import { ProductCard } from '../ui/ProductCard.jsx';
import { ProductCardSkeleton } from '../ui/Skeleton.jsx';
import { Reveal } from '../ui/Reveal.jsx';

export function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts({ limit: 4, sortBy: 'popular' })
      .then((data) => {
        if (active) setProducts(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-12 sm:py-16 bg-brand-surface">
      <div className="container-app">
        <SectionHeading
          eyebrow={ar.featuredProducts.eyebrow}
          title={ar.featuredProducts.title}
          actionLabel={ar.featuredProducts.viewAllLink}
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
              <Reveal key={product.id} delay={idx * 90}>
                <ProductCard product={product} />
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default FeaturedProducts;
