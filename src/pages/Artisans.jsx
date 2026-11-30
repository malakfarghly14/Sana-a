import { useEffect, useState } from 'react';
import { Search, Store } from 'lucide-react';
import { getApprovedSellers } from '../services/sellerService.js';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { cn } from '../utils/cn.js';
import { Breadcrumb } from '../components/ui/Breadcrumb.jsx';
import { Input } from '../components/ui/Input.jsx';
import { ArtisanCardSkeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Reveal } from '../components/ui/Reveal.jsx';
import { ArtisanCard } from '../components/sections/artisans/ArtisanCard.jsx';
import { ArtisansCTA } from '../components/sections/artisans/ArtisansCTA.jsx';

export function Artisans() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedGovernorate, setSelectedGovernorate] = useState('all');

  useEffect(() => {
    let active = true;
    getApprovedSellers()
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

  const governorates = [
    'all',
    ...Array.from(
      new Set(sellers.map((s) => s.contactInfo?.governorate).filter(Boolean))
    ),
  ];

  const filteredSellers = sellers.filter((seller) => {
    const matchesGov =
      selectedGovernorate === 'all' ||
      seller.contactInfo?.governorate === selectedGovernorate;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      seller.storeName.toLowerCase().includes(q) ||
      seller.description.toLowerCase().includes(q) ||
      seller.contactInfo?.city?.toLowerCase().includes(q);
    return matchesGov && matchesQuery;
  });

  return (
    <div className="container-app py-8 sm:py-12">
      <Breadcrumb
        items={[
          { label: ar.pages.products.breadcrumbHome, to: routes.HOME },
          { label: ar.pages.artisans.title },
        ]}
      />

      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-primary mb-2">
            <span className="w-6 h-0.5 bg-brand-primary rounded-pill animate-line-expand" />
            <span className="animate-text-rtl">{ar.pages.artisans.eyebrow}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-dark animate-text-up delay-75">
            {ar.pages.artisans.title}
          </h1>
          <p className="text-sm sm:text-base text-brand-muted mt-1.5 max-w-2xl animate-text-up delay-150">
            {ar.pages.artisans.subtitle}
          </p>
        </div>

        <div className="w-full lg:w-72 shrink-0 animate-text-up delay-150">
          <Input
            type="search"
            shape="pill"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ar.pages.artisans.searchPlaceholder}
            rightIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      {/* Governorate filter pills */}
      <div className="flex flex-wrap items-center gap-2 mb-8">
        {governorates.map((gov) => {
          const active = selectedGovernorate === gov;
          return (
            <button
              key={gov}
              type="button"
              onClick={() => setSelectedGovernorate(gov)}
              className={cn(
                'px-4 py-1.5 rounded-pill text-xs font-bold transition-colors cursor-pointer',
                active
                  ? 'bg-brand-primary text-brand-textLight shadow-sm'
                  : 'bg-brand-surface border border-brand-border text-brand-dark hover:border-brand-primary'
              )}
            >
              {gov === 'all' ? ar.pages.artisans.allFilter : gov}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-page-fade">
          {[1, 2, 3].map((idx) => (
            <ArtisanCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredSellers.length === 0 ? (
        <div className="animate-page-enter">
          <EmptyState
            icon={Store}
            title={ar.common.empty}
            actionLabel={ar.common.backHome}
            actionTo={routes.HOME}
          />
        </div>
      ) : (
        <div
          key={`gov-${selectedGovernorate}-${search}`}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          {filteredSellers.map((seller, idx) => (
            <div
              key={seller.id}
              className="animate-card-in"
              style={{ animationDelay: `${Math.min(idx, 8) * 60}ms` }}
            >
              <ArtisanCard seller={seller} />
            </div>
          ))}
        </div>
      )}

      <Reveal delay={80}>
        <ArtisansCTA />
      </Reveal>
    </div>
  );
}

export default Artisans;
