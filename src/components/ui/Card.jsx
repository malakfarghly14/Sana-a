import { cn } from '../../utils/cn.js';

export function Card({ className = '', hoverable = false, children, ...props }) {
  return (
    <div
      className={cn(
        'rounded-lg bg-brand-surface border border-brand-border overflow-hidden transition-colors duration-200',
        hoverable &&
          'transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-lg hover:border-brand-primary/35',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
