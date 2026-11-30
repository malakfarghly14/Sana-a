import { Link } from 'react-router-dom';
import { MapPin, ArrowLeft } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { buildArtisanRoute } from '../../../config/routes.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';
import { Rating } from '../../ui/Rating.jsx';
import { Button } from '../../ui/Button.jsx';

export function ArtisanCard({ seller }) {
  return (
    <Card hoverable className="group flex flex-col h-full">
      {/* Cover banner + overlapping circular logo */}
      <div className="relative h-36 bg-brand-creamDark overflow-hidden">
        <img
          src={seller.coverImage || seller.logo}
          alt={seller.storeName}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-brand-dark/55 to-transparent transition-opacity duration-300"
          aria-hidden="true"
        />

        <div className="absolute -bottom-8 right-5">
          <img
            src={seller.logo}
            alt={seller.storeName}
            className="w-16 h-16 rounded-pill object-cover border-4 border-brand-surface bg-brand-cream shadow-sm transition-transform duration-300 ease-out group-hover:scale-105"
          />
        </div>

        <div className="absolute top-3 left-3">
          <Badge variant="success" dot>
            {ar.pages.artisans.verifiedBadge}
          </Badge>
        </div>
      </div>

      <div className="pt-11 px-5 pb-5 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2 mb-1">
          <Link
            to={buildArtisanRoute(seller.id)}
            className="text-lg font-extrabold text-brand-dark hover:text-brand-primary transition-colors"
          >
            {seller.storeName}
          </Link>
          <Rating value={seller.rating || 4.8} />
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-brand-muted mb-3">
          <span className="inline-flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-brand-primary" />
            <span>{seller.contactInfo?.city}</span>
          </span>
          {seller.specialty && (
            <span className="px-2 py-0.5 rounded-pill bg-brand-cream text-brand-primary font-bold">
              {seller.specialty}
            </span>
          )}
        </div>

        <p className="text-sm text-brand-textSecondary leading-relaxed mb-5 flex-1">
          {seller.description}
        </p>

        <div className="pt-4 border-t border-brand-border flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-brand-muted">
            {formatNumber(seller.productsCount || 0)}{' '}
            {ar.pages.artisans.piecesLabel}
          </span>

          <Link to={buildArtisanRoute(seller.id)}>
            <Button variant="secondary" size="sm" className="text-xs group/btn">
              <span>{ar.pages.artisans.viewProducts}</span>
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover/btn:-translate-x-1" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default ArtisanCard;
