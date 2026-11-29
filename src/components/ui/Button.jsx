import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  primary:
    'bg-brand-primary text-brand-textLight hover:bg-brand-primaryHover shadow-md focus-visible:ring-brand-primary',
  secondary:
    'bg-brand-surface text-brand-dark border border-brand-border hover:border-brand-borderDark hover:bg-brand-cream focus-visible:ring-brand-primary',
  outlineLight:
    'border border-brand-textLight/60 text-brand-textLight hover:bg-brand-textLight/10 focus-visible:ring-brand-textLight',
  outline:
    'border border-brand-borderDark text-brand-dark hover:border-brand-primary hover:text-brand-primary bg-brand-surface focus-visible:ring-brand-primary',
  cream:
    'bg-brand-creamDark text-brand-dark hover:bg-brand-border focus-visible:ring-brand-primary',
  ghost:
    'text-brand-primary hover:bg-brand-primaryLight/40 focus-visible:ring-brand-primary',
  danger:
    'bg-brand-danger text-brand-textLight hover:opacity-90 shadow-sm focus-visible:ring-brand-danger',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-2.5 text-sm sm:text-base',
  lg: 'px-7 py-3.5 text-base',
};

export const Button = forwardRef(function Button(
  {
    variant = 'primary',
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
        'inline-flex items-center justify-center gap-2 rounded-lg font-bold transition-all duration-200 ease-out active:scale-[0.97] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});

export default Button;
