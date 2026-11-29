import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getMainCategories } from '../../services/categoryService.js';
import { buildCategoryRoute, routes } from '../../config/routes.js';
import { ar } from '../../content/ar.js';
import { formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../ui/SectionHeading.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';
import { Reveal } from '../ui/Reveal.jsx';

export function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMainCategories()
      .then((data) => {
        if (active) setCategories(data.slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="py-12 sm:py-16 bg-brand-cream">
      <div className="container-app">
        <SectionHeading
          eyebrow={ar.categories.eyebrow}
          title={ar.categories.title}
          actionLabel={ar.categories.viewAllLink}
          actionTo={routes.PRODUCTS}
        />

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((idx) => (
              <Skeleton key={idx} className="aspect-[4/4] w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {categories.map((category, idx) => (
              <Reveal key={category.id} delay={idx * 90}>
                <Link
                  to={buildCategoryRoute(category.slug)}
                  className="group relative aspect-[4/4] rounded-xl overflow-hidden bg-brand-dark block shadow-sm hover:shadow-xl transition-all duration-300 ease-out hover:-translate-y-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary"
                >
                  <img
                    src={category.image}
                    alt={category.name}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
                  />

                  <div
                    className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/30 to-transparent transition-opacity duration-300"
                    aria-hidden="true"
                  />

                  <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-2 transition-transform duration-300 ease-out group-hover:-translate-y-1">
                    <div className="text-right">
                      <p className="text-[11px] text-brand-cream/80 mb-0.5 transition-colors group-hover:text-brand-accent">
                        {formatNumber(category.productCount)} {ar.common.piecesCount}
                      </p>
                      <h3 className="text-base font-extrabold text-brand-textLight">
                        {category.name}
                      </h3>
                    </div>

                    <span className="w-8 h-8 rounded-pill border border-brand-textLight/50 text-brand-textLight flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-brand-primary group-hover:border-brand-primary group-hover:-translate-x-1">
                      <ArrowLeft className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Categories;
