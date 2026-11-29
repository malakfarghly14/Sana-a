import { Truck } from 'lucide-react';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { PromoCodesGrid } from '../components/sections/offers/PromoCodesGrid.jsx';
import { DiscountedProducts } from '../components/sections/offers/DiscountedProducts.jsx';

export function Offers() {
  return (
    <div className="container-app py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: ar.pages.products.breadcrumbHome, to: routes.HOME },
          { label: ar.pages.offers.title },
        ]}
      />

      <SectionHeading
        eyebrow={ar.pages.offers.eyebrow}
        title={ar.pages.offers.title}
        subtitle={ar.pages.offers.subtitle}
      />

      <div className="mb-10 rounded-xl bg-brand-sage text-brand-textLight px-6 py-4 flex items-center gap-3 shadow-sm">
        <Truck className="w-5 h-5 shrink-0" />
        <p className="text-sm font-bold">{ar.pages.offers.freeShippingBanner}</p>
      </div>

      <PromoCodesGrid />
      <DiscountedProducts />
    </div>
  );
}

export default Offers;
