import { ChevronRight, ChevronLeft } from 'lucide-react';
import { formatNumber } from '../../utils/formatPrice.js';
import { cn } from '../../utils/cn.js';

function getPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  if (currentPage > 3) pages.push('...');

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }

  if (currentPage < totalPages - 2) pages.push('...');
  pages.push(totalPages);
  return pages;
}

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  className = '',
}) {
  if (totalPages <= 1) return null;

  const pages = getPageNumbers(currentPage, totalPages);

  return (
    <nav
      aria-label="التنقل بين الصفحات"
      className={cn('flex items-center justify-center gap-2 mt-10', className)}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        aria-label="الصفحة السابقة"
        className="w-9 h-9 rounded-md bg-brand-surface border border-brand-border text-brand-dark hover:border-brand-primary disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {pages.map((item, idx) =>
        item === '...' ? (
          <span
            key={`ellipsis_${idx}`}
            className="px-1.5 text-sm font-bold text-brand-muted select-none"
          >
            ...
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPageChange(item)}
            aria-current={item === currentPage ? 'page' : undefined}
            className={cn(
              'w-9 h-9 rounded-md text-xs font-bold flex items-center justify-center transition-colors cursor-pointer',
              item === currentPage
                ? 'bg-brand-primary text-brand-textLight shadow-sm'
                : 'bg-brand-surface border border-brand-border text-brand-dark hover:border-brand-primary'
            )}
          >
            {formatNumber(item)}
          </button>
        )
      )}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        aria-label="الصفحة التالية"
        className="w-9 h-9 rounded-md bg-brand-surface border border-brand-border text-brand-dark hover:border-brand-primary disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
    </nav>
  );
}

export default Pagination;
