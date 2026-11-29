import { Store, ShieldCheck } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatPrice, formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Button } from '../../ui/Button.jsx';
import { CouponBox } from './CouponBox.jsx';

export function OrderSummaryCard({
  sellerGroups = [],
  subtotal = 0,
  discountAmount = 0,
  shippingFee = 0,
  total = 0,
  appliedCoupon = null,
  onApplyCoupon,
  onRemoveCoupon,
  error = '',
  onConfirm,
}) {
  const copy = ar.pages.checkout;

  return (
    <Card className="p-6 bg-brand-surface sticky top-24">
      <h2 className="text-base font-extrabold text-brand-dark pb-4 mb-4 border-b border-brand-border">
        {copy.summaryTitle}
      </h2>

      <div className="space-y-4 mb-4 max-h-72 overflow-y-auto pl-1">
        {sellerGroups.map((group) => (
          <div
            key={group.seller?.id}
            className="pb-3 border-b border-brand-border last:border-b-0 last:pb-0"
          >
            <p className="text-xs font-bold text-brand-primary inline-flex items-center gap-1.5 mb-2">
              <Store className="w-3.5 h-3.5" />
              <span>
                {copy.sellerPrefix} {group.seller?.storeName}
              </span>
            </p>

            <div className="space-y-2.5">
              {group.entries.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={product.images?.[0]}
                      alt={product.name}
                      className="w-10 h-10 rounded object-cover bg-brand-cream shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-bold text-brand-dark truncate">
                        {product.name}
                      </p>
                      <p className="text-brand-muted">
                        ×{formatNumber(quantity)}
                      </p>
                    </div>
                  </div>
                  <span className="font-bold text-brand-dark shrink-0">
                    {formatPrice(product.price * quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <CouponBox
        subtotal={subtotal}
        appliedCoupon={appliedCoupon}
        onApply={onApplyCoupon}
        onRemove={onRemoveCoupon}
      />

      <div className="space-y-2.5 pt-4 border-t border-brand-border text-sm">
        <div className="flex items-center justify-between text-brand-textSecondary">
          <span>{copy.subtotalLabel}</span>
          <span className="font-bold">{formatPrice(subtotal)}</span>
        </div>

        {discountAmount > 0 && (
          <div className="flex items-center justify-between text-brand-success">
            <span>{copy.discountLabel}</span>
            <span className="font-bold">- {formatPrice(discountAmount)}</span>
          </div>
        )}

        <div className="flex items-center justify-between text-brand-textSecondary">
          <span>{copy.shippingFeeLabel}</span>
          <span className="font-bold text-brand-success">
            {shippingFee === 0 ? copy.freeShippingLabel : formatPrice(shippingFee)}
          </span>
        </div>

        <div className="flex items-center justify-between text-base font-extrabold text-brand-dark pt-3 border-t border-brand-border">
          <span>{copy.totalLabel}</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      {error && (
        <p className="mt-4 text-xs font-semibold text-brand-danger">{error}</p>
      )}

      <Button
        type="button"
        variant="primary"
        size="lg"
        onClick={onConfirm}
        className="w-full mt-5"
      >
        <ShieldCheck className="w-4 h-4" />
        <span>{copy.confirmButton}</span>
      </Button>
    </Card>
  );
}

export default OrderSummaryCard;
