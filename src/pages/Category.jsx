import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { getCategoryBySlug } from '../services/categoryService.js';
import { getProducts } from '../services/productService.js';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function Category() {
  const { slug } = useParams();
  const [category, setCategory] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getCategoryBySlug(slug), getProducts({ categorySlug: slug })])
      .then(([cat, items]) => {
        if (active) {
          setCategory(cat);
          setProducts(items);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className="container-app py-10 sm:py-14">
      <SectionHeading
        title={category?.name || ar.pages.category.title}
        subtitle={category?.description || ar.pages.category.subtitle}
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={ar.common.empty}
          actionLabel={ar.common.backHome}
          actionTo={routes.HOME}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default Category;
