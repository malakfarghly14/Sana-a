import logoImg from './logo.png';
import { brand } from '../../config/brand.js';
import { cn } from '../../utils/cn.js';

const SIZE_CLASSES = {
  sm: 'h-12',
  md: 'h-16 -mb-1',
  lg: 'h-24 -mb-2',
};

export function Logo({ size = 'md', variant = 'dark', className = '' }) {
  const heightClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const isLight = variant === 'light';

  return (
    <div
      className={cn(
        'inline-flex items-center select-none overflow-hidden',
        isLight && 'bg-brand-cream rounded-lg px-2.5 py-1.5 shadow-sm',
        className
      )}
    >
      <img
        src={logoImg}
        alt={brand.logo.iconAlt}
        className={cn('w-auto object-contain', heightClass)}
      />
    </div>
  );
}

export default Logo;
