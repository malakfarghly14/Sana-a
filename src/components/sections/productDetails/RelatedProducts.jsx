import { ar } from '../../../content/ar.js';
import { routes } from '../../../config/routes.js';
import { SectionHeading } from '../../ui/SectionHeading.jsx';
import { ProductCard } from '../../ui/ProductCard.jsx';

export function RelatedProducts({ products = [] }) {
  if (products.length === 0) return null;

  return (
    <section className="mt-14 pt-10 border-t border-brand-border">
      <SectionHeading
        eyebrow={ar.pages.productDetails.relatedEyebrow}
        title={ar.pages.productDetails.relatedTitle}
        actionLabel={ar.featuredProducts.viewAllLink}
        actionTo={routes.PRODUCTS}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {products.map((item) => (
          <ProductCard key={item.id} product={item} />
        ))}
      </div>
    </section>
  );
}

export default RelatedProducts;
