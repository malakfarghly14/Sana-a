import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  primary: 'bg-brand-primary text-brand-textLight',
  accent: 'bg-brand-accentSoft text-brand-primary',
  dark: 'bg-brand-dark text-brand-textLight',
  success: 'bg-brand-successBg text-brand-success',
  warning: 'bg-brand-warningBg text-brand-warning',
  danger: 'bg-brand-dangerBg text-brand-danger',
  neutral: 'bg-brand-surface text-brand-dark border border-brand-border',
};

const DOT_CLASSES = {
  success: 'bg-brand-success',
  warning: 'bg-brand-warning',
  danger: 'bg-brand-danger',
};

export function Badge({
  variant = 'accent',
  dot = false,
  className = '',
  children,
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-xs font-bold',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.accent,
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-pill shrink-0',
            DOT_CLASSES[variant] || 'bg-current'
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}

export default Badge;
