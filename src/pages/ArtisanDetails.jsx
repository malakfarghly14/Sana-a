import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Store, PackageSearch } from 'lucide-react';
import { getSellerById } from '../services/sellerService.js';
import { getProducts } from '../services/productService.js';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { ProductCard } from '../components/ui/ProductCard.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ArtisanProfileHeader } from '../components/sections/artisans/ArtisanProfileHeader.jsx';

export function ArtisanDetails() {
  const { id } = useParams();
  const [seller, setSeller] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([getSellerById(id), getProducts({ sellerId: id })])
      .then(([sellerData, sellerProducts]) => {
        if (!active) return;
        setSeller(sellerData);
        setProducts(sellerProducts);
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
      <div className="container-app py-10 sm:py-14 space-y-6">
        <Skeleton className="h-72 w-full rounded-xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-80 w-full rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (!seller) {
    return (
      <div className="container-app py-12 sm:py-16">
        <EmptyState
          icon={Store}
          title={ar.pages.artisans.notFoundTitle}
          subtitle={ar.pages.artisans.notFoundSubtitle}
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
          { label: ar.pages.artisans.title, to: routes.WORKSHOPS },
          { label: seller.storeName },
        ]}
      />

      <ArtisanProfileHeader seller={seller} productsCount={products.length} />

      <h2 className="text-xl sm:text-2xl font-extrabold text-brand-dark mb-6">
        {ar.pages.artisans.storeProductsTitle}
      </h2>

      {products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title={ar.common.empty}
          actionLabel={ar.pages.cart.browseCta}
          actionTo={routes.PRODUCTS}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default ArtisanDetails;
