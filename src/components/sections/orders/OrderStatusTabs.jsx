import { ar } from '../../../content/ar.js';
import { formatNumber } from '../../../utils/formatPrice.js';
import { cn } from '../../../utils/cn.js';

export function OrderStatusTabs({ activeTab, onTabChange, totalCount = 0 }) {
  const tabs = [
    { id: 'all', label: ar.pages.orders.tabs.all, count: totalCount },
    { id: 'pending', label: ar.pages.orders.tabs.pending },
    { id: 'shipping', label: ar.pages.orders.tabs.shipping },
    { id: 'completed', label: ar.pages.orders.tabs.completed },
  ];

  return (
    <div
      className="flex items-center gap-6 border-b border-brand-border mb-6 overflow-x-auto"
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              'relative pb-3 text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer',
              isActive
                ? 'text-brand-primary border-b-2 border-brand-primary'
                : 'text-brand-muted hover:text-brand-dark'
            )}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-pill bg-brand-creamDark text-brand-dark text-[11px] font-bold">
                {formatNumber(tab.count)}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default OrderStatusTabs;
