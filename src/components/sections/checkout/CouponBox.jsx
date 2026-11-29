import { useState } from 'react';
import { Tag, X } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { validateCoupon } from '../../../services/couponService.js';
import { formatPrice } from '../../../utils/formatPrice.js';
import { Button } from '../../ui/Button.jsx';

export function CouponBox({ subtotal, appliedCoupon, onApply, onRemove }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const copy = ar.pages.checkout;

  const handleApply = async (event) => {
    event.preventDefault();
    if (!code.trim()) return;
    setChecking(true);
    setError('');
    const result = await validateCoupon(code, subtotal);
    setChecking(false);

    if (!result.valid) {
      setError(copy.couponInvalid);
      return;
    }

    onApply(result);
    setCode('');
  };

  if (appliedCoupon) {
    return (
      <div className="my-4 p-3 rounded-md bg-brand-successBg border border-brand-success/20 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-brand-success">
          <Tag className="w-3.5 h-3.5 shrink-0" />
          <span>
            {copy.couponApplied} ({appliedCoupon.coupon.code}) —{' '}
            {formatPrice(appliedCoupon.discountAmount)}
          </span>
        </div>
        <button
          type="button"
          onClick={onRemove}
          aria-label={copy.removeCoupon}
          className="text-brand-success hover:text-brand-danger transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="my-4 pt-4 border-t border-brand-border">
      <label
        htmlFor="checkout-coupon"
        className="block text-xs font-bold text-brand-dark mb-2"
      >
        {copy.couponLabel}
      </label>
      <form onSubmit={handleApply} className="flex items-center gap-2">
        <input
          id="checkout-coupon"
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={copy.couponPlaceholder}
          className="flex-1 rounded-md bg-brand-cream border border-brand-border px-3 py-2 text-xs text-brand-dark placeholder:text-brand-muted focus:outline-none focus:border-brand-primary uppercase"
        />
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={checking}
          className="text-xs px-4 py-2 shrink-0"
        >
          {copy.applyCoupon}
        </Button>
      </form>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-brand-danger">{error}</p>
      )}
    </div>
  );
}

export default CouponBox;
