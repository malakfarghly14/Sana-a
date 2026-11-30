import { useState } from 'react';
import { Tag, Copy, Check } from 'lucide-react';
import { mockPromoOffers } from '../../../mocks/offers.js';
import { ar } from '../../../content/ar.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';

export function PromoCodesGrid() {
  const [copiedId, setCopiedId] = useState(null);
  const copy = ar.pages.offers;

  const handleCopy = (offer) => {
    navigator.clipboard?.writeText(offer.code);
    setCopiedId(offer.id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <section className="mb-12">
      <h2 className="text-xl font-extrabold text-brand-dark mb-5">
        {copy.couponsTitle}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {mockPromoOffers.map((offer, idx) => {
          const isCopied = copiedId === offer.id;
          return (
            <Card
              key={offer.id}
              hoverable
              className="p-5 flex flex-col justify-between animate-card-in"
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="w-10 h-10 rounded-lg bg-brand-accentSoft text-brand-primary flex items-center justify-center">
                    <Tag className="w-5 h-5" />
                  </span>
                  <Badge variant="accent">{offer.badge}</Badge>
                </div>

                <h3 className="text-base font-extrabold text-brand-dark mb-1">
                  {offer.title}
                </h3>
                <p className="text-xs text-brand-muted leading-relaxed mb-4">
                  {offer.description}
                </p>
              </div>

              <div className="pt-3 border-t border-brand-border flex items-center justify-between gap-3">
                <code className="px-3 py-1.5 rounded-md bg-brand-cream border border-dashed border-brand-primary text-xs font-extrabold text-brand-primary tracking-wider">
                  {offer.code}
                </code>

                <button
                  type="button"
                  onClick={() => handleCopy(offer)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-dark hover:text-brand-primary transition-colors cursor-pointer"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-brand-success" />
                      <span className="text-brand-success">
                        {copy.copiedCode}
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copy.copyCode}</span>
                    </>
                  )}
                </button>
              </div>
            </Card>
          );
        })}
      </div>
    </section>
  );
}

export default PromoCodesGrid;
