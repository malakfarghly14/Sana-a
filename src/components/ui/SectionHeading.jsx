import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { cn } from '../../utils/cn.js';
import { Reveal } from './Reveal.jsx';

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
  rightSlot,
  as: HeadingTag = 'h2',
  className = '',
}) {
  return (
    <Reveal
      className={cn(
        'flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8',
        className
      )}
    >
      <div>
        {eyebrow && (
          <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-primary mb-2">
            <span className="w-6 h-0.5 bg-brand-primary rounded-pill animate-line-expand" />
            <span className="animate-text-rtl">{eyebrow}</span>
          </div>
        )}
        <HeadingTag className="text-2xl sm:text-3xl font-extrabold text-brand-dark transition-colors duration-200 animate-text-up delay-75">
          {title}
        </HeadingTag>
        {subtitle && (
          <p className="text-sm sm:text-base text-brand-muted mt-1.5 max-w-2xl animate-text-up delay-150">
            {subtitle}
          </p>
        )}
      </div>

      {rightSlot}

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="group inline-flex items-center gap-1.5 text-sm font-bold text-brand-primary hover:text-brand-primaryHover transition-colors shrink-0"
        >
          <span>{actionLabel}</span>
          <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
        </Link>
      )}
    </Reveal>
  );
}

export default SectionHeading;
