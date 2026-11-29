import { Star } from 'lucide-react';
import { formatNumber } from '../../utils/formatPrice.js';
import { cn } from '../../utils/cn.js';

export function Rating({ value = 0, count, className = '' }) {
  return (
    <div className={cn('inline-flex items-center gap-1 text-xs', className)}>
      <Star className="w-3.5 h-3.5 fill-brand-warning text-brand-warning" />
      <span className="font-bold text-brand-dark">{formatNumber(value)}</span>
      {typeof count === 'number' && count > 0 && (
        <span className="text-brand-muted">({formatNumber(count)})</span>
      )}
    </div>
  );
}

export default Rating;
