import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function Breadcrumb({ items = [], className = '' }) {
  return (
    <nav
      aria-label="مسار التنقل"
      className={cn(
        'flex items-center gap-1.5 text-xs text-brand-muted mb-4',
        className
      )}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span key={item.label} className="inline-flex items-center gap-1.5">
            {index > 0 && <ChevronLeft className="w-3.5 h-3.5 text-brand-muted" />}
            {isLast || !item.to ? (
              <span className="font-bold text-brand-dark">{item.label}</span>
            ) : (
              <Link
                to={item.to}
                className="hover:text-brand-primary transition-colors"
              >
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}

export default Breadcrumb;
