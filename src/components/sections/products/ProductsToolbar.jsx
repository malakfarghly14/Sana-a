import { X, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { ar } from '../../../content/ar.js';

export function ProductsToolbar({
  activeChips = [],
  onRemoveChip,
  sortBy,
  onSortChange,
  onOpenMobileFilter,
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 mb-6 border-t border-brand-border">
      {/* Right side in RTL: Mobile filter trigger + Active filter chips */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onOpenMobileFilter}
          className="lg:hidden inline-flex items-center gap-2 rounded-pill bg-brand-surface border border-brand-border px-3.5 py-1.5 text-xs font-bold text-brand-dark hover:border-brand-primary transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-brand-primary" />
          <span>{ar.pages.products.mobileFilterButton}</span>
        </button>

        {activeChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => onRemoveChip(chip)}
            className="inline-flex items-center gap-1.5 rounded-pill bg-brand-primaryLight text-brand-primary px-3 py-1.5 text-xs font-bold hover:bg-brand-primary hover:text-brand-textLight transition-colors cursor-pointer"
          >
            <span>{chip.label}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        ))}
      </div>

      {/* Left side in RTL: Sort dropdown */}
      <div className="relative inline-flex items-center gap-2">
        <span className="text-xs text-brand-muted">
          {ar.pages.products.sortByLabel}
        </span>
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label={ar.pages.products.sortByLabel}
            className="appearance-none bg-transparent pl-6 pr-2 py-1 text-xs font-bold text-brand-dark focus:outline-none cursor-pointer"
          >
            {Object.entries(ar.pages.products.sortOptions).map(
              ([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              )
            )}
          </select>
          <ChevronDown className="w-3.5 h-3.5 text-brand-dark pointer-events-none absolute left-1 top-1/2 -translate-y-1/2" />
        </div>
      </div>
    </div>
  );
}

export default ProductsToolbar;
