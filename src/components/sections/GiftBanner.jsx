import { Link } from 'react-router-dom';
import { ar } from '../../content/ar.js';
import { routes } from '../../config/routes.js';
import { Button } from '../ui/Button.jsx';

export function GiftBanner() {
  return (
    <section id="gifts" className="py-10 sm:py-14 bg-brand-cream">
      <div className="container-app">
        <div className="relative overflow-hidden rounded-xl bg-brand-sage text-brand-textLight px-7 py-10 sm:px-12 sm:py-14 flex flex-col md:flex-row md:items-center justify-between gap-8 shadow-sm">
          {/* Decorative overlapping outlined circles on the left */}
          <div
            className="hidden md:block absolute left-10 top-1/2 -translate-y-1/2 pointer-events-none opacity-25"
            aria-hidden="true"
          >
            <div className="relative w-56 h-36">
              <span className="absolute left-0 top-0 w-36 h-36 rounded-pill border border-brand-textLight" />
              <span className="absolute left-12 top-0 w-36 h-36 rounded-pill border border-brand-textLight" />
              <span className="absolute left-24 top-0 w-36 h-36 rounded-pill border border-brand-textLight" />
            </div>
          </div>

          <div className="relative z-10 max-w-lg text-right">
            <span className="text-xs font-semibold text-brand-textLight block mb-2">
              {ar.giftBanner.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-brand-textLight mb-2">
              {ar.giftBanner.title}
            </h2>
            <p className="text-sm sm:text-base text-brand-textLight mb-6">
              {ar.giftBanner.subtitle}
            </p>
            <Link to={routes.PRODUCTS}>
              <Button
                variant="secondary"
                size="md"
                className="border-none bg-brand-surface text-brand-dark hover:bg-brand-cream shadow-sm"
              >
                {ar.giftBanner.cta}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default GiftBanner;
