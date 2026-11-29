import { useEffect, useState } from 'react';
import { Scale } from 'lucide-react';
import { useCompareStore } from '../store/compareStore.js';
import { getProductById } from '../services/productService.js';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { CompareTable } from '../components/sections/compare/CompareTable.jsx';

export function Compare() {
  const { productIds, removeFromCompare } = useCompareStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all(productIds.map((id) => getProductById(id)))
      .then((resolved) => {
        if (active) setProducts(resolved.filter(Boolean));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productIds]);

  return (
    <div className="container-app py-10 sm:py-14">
      <SectionHeading
        eyebrow={ar.pages.compare.eyebrow}
        title={ar.pages.compare.title}
        subtitle={ar.pages.compare.subtitle}
      />

      {loading ? (
        <Skeleton className="h-[460px] w-full rounded-xl" />
      ) : products.length === 0 ? (
        <EmptyState
          icon={Scale}
          title={ar.pages.compare.emptyTitle}
          subtitle={ar.pages.compare.emptySubtitle}
          actionLabel={ar.pages.cart.browseCta}
          actionTo={routes.PRODUCTS}
        />
      ) : (
        <CompareTable products={products} onRemove={removeFromCompare} />
      )}
    </div>
  );
}

export default Compare;
