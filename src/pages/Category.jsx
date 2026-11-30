import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import { getCategoryBySlug } from '../services/categoryService.js';
import { getProducts } from '../services/productService.js';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { ProductCardSkeleton } from '../components/ui/Skeleton.jsx';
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-page-fade">
          {[1, 2, 3].map((idx) => (
            <ProductCardSkeleton key={idx} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="animate-page-enter">
          <EmptyState
            icon={PackageSearch}
            title={ar.common.empty}
            actionLabel={ar.common.backHome}
            actionTo={routes.HOME}
          />
        </div>
      ) : (
        <div key={slug} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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

export default Category;
