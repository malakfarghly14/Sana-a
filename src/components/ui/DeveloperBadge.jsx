import moradLogo from '../../assets/logo/morad-logo.png';
import { cn } from '../../utils/cn.js';

export function DeveloperBadge({ className = '', compact = false }) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2.5 rounded-xl bg-white border border-brand-border/80 shadow-sm',
        compact ? 'px-2.5 py-1.5' : 'px-3.5 py-2',
        className
      )}
    >
      <img
        src={moradLogo}
        alt="Morad Ayada - Build Create Inspire"
        className={cn('object-contain shrink-0', compact ? 'h-8 w-auto' : 'h-10 w-auto')}
      />
      <div className="text-right leading-tight">
        <span className="block text-[10px] font-bold text-brand-muted">
          تطوير وهندسة
        </span>
        <span className="block text-xs font-extrabold text-brand-dark">
          مراد عياده
        </span>
      </div>
    </div>
  );
}

export default DeveloperBadge;
