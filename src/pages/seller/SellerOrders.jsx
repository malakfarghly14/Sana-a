import { useState } from 'react';
import { useSellerStore } from '../../store/sellerStore.js';
import { ar } from '../../content/ar.js';
import { cn } from '../../utils/cn.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { SellerOrdersTable } from '../../components/sections/seller/SellerOrdersTable.jsx';

export function SellerOrders() {
  const { orders, updateOrderStatus } = useSellerStore();
  const [activeTab, setActiveTab] = useState('all');
  const copy = ar.sellerPortal.orders;

  const filtered = orders.filter((order) =>
    activeTab === 'all' ? true : order.status === activeTab
  );

  return (
    <div>
      <SectionHeading title={copy.title} subtitle={copy.subtitle} />

      <div className="flex items-center gap-5 border-b border-brand-border mb-6 overflow-x-auto">
        {Object.entries(copy.tabs).map(([key, label]) => {
          const active = activeTab === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={cn(
                'pb-3 text-sm font-bold whitespace-nowrap transition-colors cursor-pointer',
                active
                  ? 'text-brand-primary border-b-2 border-brand-primary'
                  : 'text-brand-muted hover:text-brand-dark'
              )}
            >
              {label}
            </button>
          );
        })}
      </div>

      <SellerOrdersTable
        orders={filtered}
        onStatusChange={updateOrderStatus}
      />
    </div>
  );
}

export default SellerOrders;
