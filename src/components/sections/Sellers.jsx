import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, BadgeCheck } from 'lucide-react';
import { getApprovedSellers } from '../../services/sellerService.js';
import { routes } from '../../config/routes.js';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../ui/SectionHeading.jsx';
import { Card } from '../ui/Card.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Skeleton } from '../ui/Skeleton.jsx';

export function Sellers() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getApprovedSellers(3)
      .then((data) => {
        if (active) setSellers(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="sellers" className="py-12 sm:py-16 bg-brand-cream">
      <div className="container-app">
        <SectionHeading
          eyebrow={ar.sellers.eyebrow}
          title={ar.sellers.title}
          subtitle={ar.sellers.subtitle}
        />

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <Skeleton key={idx} className="h-56 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sellers.map((seller) => (
              <Card key={seller.id} hoverable className="p-6 flex flex-col">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <img
                    src={seller.logo}
                    alt={seller.storeName}
                    loading="lazy"
                    className="w-16 h-16 rounded-pill object-cover border-2 border-brand-accentSoft"
                  />
                  <Badge variant="accent">
                    <BadgeCheck className="w-3.5 h-3.5" />
                    <span>{ar.sellers.verifiedBadge}</span>
                  </Badge>
                </div>

                <h3 className="text-lg font-extrabold text-brand-dark mb-1">
                  {seller.storeName}
                </h3>

                <div className="inline-flex items-center gap-1.5 text-xs text-brand-muted mb-3">
                  <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{seller.contactInfo?.city}</span>
                </div>

                <p className="text-sm text-brand-textSecondary leading-relaxed mb-5 flex-1">
                  {seller.description}
                </p>

                <Link
                  to={`${routes.PRODUCTS}?q=${encodeURIComponent(seller.storeName)}`}
                >
                  <Button variant="outline" size="sm" className="w-full">
                    {ar.sellers.visitStore}
                  </Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Sellers;
