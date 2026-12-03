import { ar } from '../../../content/ar.js';
import { site } from '../../../config/site.js';
import { formatNumber } from '../../../utils/formatPrice.js';

export function ProductsFilterSidebar({
  categories = [],
  selectedCategories = [],
  onToggleCategory,
  governorates = [],
  selectedGovernorate = 'all',
  onGovernorateChange,
  minPrice,
  maxPrice,
  onMinPriceChange,
  onMaxPriceChange,
  inStockOnly,
  onToggleInStock,
  onClearAll,
  inStockCount = 0,
}) {
  return (
    <aside className="rounded-xl bg-brand-surface border border-brand-border p-5 sticky top-24">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-brand-border">
        <h2 className="text-base font-extrabold text-brand-dark">
          {ar.pages.products.filterTitle}
        </h2>
        <button
          type="button"
          onClick={onClearAll}
          className="text-xs font-semibold text-brand-muted hover:text-brand-primary transition-colors cursor-pointer"
        >
          {ar.pages.products.clearAll}
        </button>
      </div>

      {/* Category Filter */}
      <div className="pb-5 mb-5 border-b border-brand-border">
        <h3 className="text-xs font-extrabold text-brand-dark mb-3">
          {ar.pages.products.categoryLabel}
        </h3>
        <ul className="space-y-2.5">
          {categories.map((cat) => {
            const checked = selectedCategories.includes(cat.id);
            return (
              <li key={cat.id}>
                <label className="flex items-center justify-between gap-2 cursor-pointer group">
                  <span className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => onToggleCategory(cat.id)}
                      className="w-4 h-4 rounded border-brand-borderDark accent-brand-primary cursor-pointer"
                    />
                    <span className="text-sm text-brand-textSecondary group-hover:text-brand-dark transition-colors">
                      {cat.name}
                    </span>
                  </span>
                  <span className="text-xs text-brand-muted tabular-nums">
                    {formatNumber(cat.productCount)}
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Governorate Filter */}
      {governorates.length > 0 && (
        <div className="pb-5 mb-5 border-b border-brand-border">
          <h3 className="text-xs font-extrabold text-brand-dark mb-3">
            المحافظة
          </h3>
          <div className="flex flex-wrap gap-2">
            {governorates.map((gov) => {
              const active = selectedGovernorate === gov;
              return (
                <button
                  key={gov}
                  type="button"
                  onClick={() => onGovernorateChange?.(gov)}
                  className={`px-3 py-1 rounded-pill text-xs font-bold transition-colors cursor-pointer ${
                    active
                      ? 'bg-brand-primary text-brand-textLight shadow-sm'
                      : 'bg-brand-cream border border-brand-border text-brand-dark hover:border-brand-primary'
                  }`}
                >
                  {gov === 'all' ? 'الكل' : gov}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Filter */}
      <div className="pb-5 mb-5 border-b border-brand-border">
        <h3 className="text-xs font-extrabold text-brand-dark mb-3">
          {ar.pages.products.priceLabel}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <input
            type="number"
            min={0}
            value={minPrice}
            onChange={(e) => onMinPriceChange(e.target.value)}
            placeholder={ar.pages.products.priceFrom}
            className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-1.5 text-xs text-brand-dark placeholder:text-brand-muted focus:outline-none focus:border-brand-primary"
          />
          <span className="text-brand-muted text-xs">—</span>
          <input
            type="number"
            min={0}
            value={maxPrice}
            onChange={(e) => onMaxPriceChange(e.target.value)}
            placeholder={ar.pages.products.priceTo}
            className="w-full rounded-md border border-brand-border bg-brand-surface px-3 py-1.5 text-xs text-brand-dark placeholder:text-brand-muted focus:outline-none focus:border-brand-primary"
          />
        </div>
        <input
          type="range"
          min={0}
          max={3000}
          step={50}
          value={maxPrice === '' ? 3000 : Number(maxPrice)}
          onChange={(e) => onMaxPriceChange(e.target.value)}
          className="w-full accent-brand-primary cursor-pointer"
          aria-label={ar.pages.products.priceLabel}
        />
        <div className="flex items-center justify-between text-[11px] text-brand-muted mt-1">
          <span>
            {formatNumber(0)} {site.currency}
          </span>
          <span>
            {formatNumber(3000)} {site.currency}
          </span>
        </div>
      </div>

      {/* Availability Filter */}
      <div>
        <h3 className="text-xs font-extrabold text-brand-dark mb-3">
          {ar.pages.products.availabilityLabel}
        </h3>
        <label className="flex items-center justify-between gap-2 cursor-pointer group">
          <span className="flex items-center gap-2.5">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={onToggleInStock}
              className="w-4 h-4 rounded border-brand-borderDark accent-brand-primary cursor-pointer"
            />
            <span className="text-sm text-brand-textSecondary group-hover:text-brand-dark transition-colors">
              {ar.pages.products.inStockOnly}
            </span>
          </span>
          <span className="text-xs text-brand-muted tabular-nums">
            {formatNumber(inStockCount)}
          </span>
        </label>
      </div>
    </aside>
  );
}

export default ProductsFilterSidebar;
