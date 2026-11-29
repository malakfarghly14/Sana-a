import { MapPin, Phone } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';
import { Rating } from '../../ui/Rating.jsx';

export function ArtisanProfileHeader({ seller, productsCount = 0 }) {
  return (
    <Card className="mb-10 overflow-hidden">
      <div className="relative h-44 sm:h-56 bg-brand-creamDark">
        <img
          src={seller.coverImage || seller.logo}
          alt={seller.storeName}
          className="w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-brand-dark/65 via-brand-dark/20 to-transparent"
          aria-hidden="true"
        />

        <div className="absolute -bottom-10 right-6">
          <img
            src={seller.logo}
            alt={seller.storeName}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-pill object-cover border-4 border-brand-surface bg-brand-cream shadow-md"
          />
        </div>

        <div className="absolute top-4 left-4">
          <Badge variant="success" dot>
            {ar.pages.artisans.verifiedBadge}
          </Badge>
        </div>
      </div>

      <div className="pt-14 px-6 pb-6">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-dark">
                {seller.storeName}
              </h1>
              {seller.specialty && (
                <Badge variant="accent">{seller.specialty}</Badge>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs text-brand-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                <span>{seller.contactInfo?.city}</span>
              </span>
              {seller.contactInfo?.phone && (
                <span dir="ltr" className="inline-flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{seller.contactInfo.phone}</span>
                </span>
              )}
              <Rating value={seller.rating || 4.8} />
            </div>
          </div>

          <div className="px-4 py-2 rounded-lg bg-brand-cream border border-brand-border text-center shrink-0">
            <span className="block text-lg font-extrabold text-brand-primary">
              {formatNumber(productsCount)}
            </span>
            <span className="text-xs font-bold text-brand-muted">
              {ar.pages.artisans.piecesLabel}
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed max-w-3xl">
          {seller.description}
        </p>
      </div>
    </Card>
  );
}

export default ArtisanProfileHeader;
