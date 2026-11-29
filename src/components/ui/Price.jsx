import { formatPrice } from '../../utils/formatPrice.js';
import { cn } from '../../utils/cn.js';

export function Price({ amount, size = 'md', className = '' }) {
  const sizeClass =
    size === 'lg'
      ? 'text-xl font-extrabold'
      : size === 'sm'
      ? 'text-sm font-bold'
      : 'text-base font-bold';

  return (
    <span className={cn('text-brand-dark tabular-nums', sizeClass, className)}>
      {formatPrice(amount)}
    </span>
  );
}

export default Price;
