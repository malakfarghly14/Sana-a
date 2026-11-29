import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  neutral:
    'bg-brand-cream text-brand-dark hover:bg-brand-creamDark border border-brand-border',
  surface:
    'bg-brand-surface text-brand-dark hover:bg-brand-cream border border-brand-border shadow-sm',
  primary:
    'bg-brand-primary text-brand-textLight hover:bg-brand-primaryHover shadow-floating',
  ghost:
    'bg-transparent text-brand-dark hover:bg-brand-cream',
};

const SIZE_CLASSES = {
  sm: 'w-9 h-9',
  md: 'w-10 h-10',
  lg: 'w-12 h-12',
};

export const IconButton = forwardRef(function IconButton(
  {
    variant = 'neutral',
    size = 'md',
    className = '',
    type = 'button',
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'relative inline-flex items-center justify-center rounded-pill transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary cursor-pointer',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});

export default IconButton;
