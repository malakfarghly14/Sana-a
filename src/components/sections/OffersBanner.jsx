import { useState } from 'react';
import { Truck, Tag, Check, Copy } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { Card } from '../ui/Card.jsx';
import { useToastStore } from '../../store/toastStore.js';

export function OffersBanner() {
  const [copied, setCopied] = useState(false);
  const showToast = useToastStore((state) => state.showToast);
  const copy = ar.offersBanner;

  const handleCopyCode = () => {
    navigator.clipboard?.writeText('SONAA10');
    setCopied(true);
    showToast({ title: 'تم نسخ كود الخصم SONAA10 بنجاح' });
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section className="py-8 bg-brand-surface border-y border-brand-border">
      <div className="container-app">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Free shipping offer */}
          <Card hoverable className="p-5 bg-brand-cream/70 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-lg bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-brand-dark group-hover:text-brand-primary transition-colors">
                {copy.freeShippingTitle}
              </h3>
              <p className="text-xs text-brand-muted mt-0.5">
                {copy.freeShippingSub}
              </p>
            </div>
          </Card>

          {/* Coupon offer */}
          <Card hoverable className="p-5 bg-brand-cream/70 flex items-center justify-between gap-4 group">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-brand-primary text-brand-textLight flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110">
                <Tag className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-extrabold text-brand-dark group-hover:text-brand-primary transition-colors">
                  {copy.couponTitle}
                </h3>
                <p className="text-xs text-brand-muted mt-0.5">
                  {copy.couponSub}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-1.5 rounded-md bg-brand-surface border border-brand-border px-3 py-2 text-xs font-bold text-brand-dark hover:border-brand-primary active:scale-95 transition-all duration-200 shrink-0 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-brand-success" />
                  <span className="text-brand-success">{copy.copiedCode}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-brand-primary" />
                  <span>{copy.copyCode}</span>
                </>
              )}
            </button>
          </Card>
        </div>
      </div>
    </section>
  );
}

export default OffersBanner;
