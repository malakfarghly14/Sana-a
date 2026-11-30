import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PackageSearch } from 'lucide-react';
import {
  getProductById,
  getProducts,
  getReviewsByProductId,
} from '../services/productService.js';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { ProductGallery } from '../components/sections/productDetails/ProductGallery.jsx';
import { ProductInfo } from '../components/sections/productDetails/ProductInfo.jsx';
import { ProductReviews } from '../components/sections/productDetails/ProductReviews.jsx';
import { RelatedProducts } from '../components/sections/productDetails/RelatedProducts.jsx';

export function ProductDetails() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([
      getProductById(id),
      getReviewsByProductId(id),
      getProducts({ limit: 5 }),
    ])
      .then(([item, itemReviews, allItems]) => {
        if (!active) return;
        setProduct(item);
        setReviews(itemReviews);
        setRelated(allItems.filter((p) => p.id !== id).slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="container-app py-10 sm:py-14 animate-page-fade">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <Skeleton className="lg:col-span-6 aspect-[4/4] rounded-xl" />
          <div className="lg:col-span-6 space-y-4">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container-app py-12 sm:py-16">
        <EmptyState
          icon={PackageSearch}
          title={ar.pages.productDetails.notFoundTitle}
          subtitle={ar.pages.productDetails.notFoundSubtitle}
          actionLabel={ar.common.backHome}
          actionTo={routes.HOME}
        />
      </div>
    );
  }

  return (
    <div className="container-app py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: ar.pages.products.breadcrumbHome, to: routes.HOME },
          { label: ar.pages.products.breadcrumbCurrent, to: routes.PRODUCTS },
          { label: product.name },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start animate-page-enter">
        <div className="lg:col-span-6">
          <ProductGallery product={product} />
        </div>
        <div className="lg:col-span-6">
          <ProductInfo product={product} />
        </div>
      </div>

      <Reveal>
        <ProductReviews initialReviews={reviews} productId={product.id} />
      </Reveal>
      <RelatedProducts products={related} />
    </div>
  );
}

export default ProductDetails;
