import { Link } from 'react-router-dom';
import { ArrowLeft, Plus } from 'lucide-react';
import { useSellerStore } from '../../store/sellerStore.js';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { SellerStatsGrid } from '../../components/sections/seller/SellerStatsGrid.jsx';
import { SellerOrdersTable } from '../../components/sections/seller/SellerOrdersTable.jsx';

export function SellerOverview() {
  const { products, orders, updateOrderStatus } = useSellerStore();
  const copy = ar.sellerPortal.overview;

  const totalSales = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const activeOrdersCount = orders.filter((o) => o.status !== 'delivered').length;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <SectionHeading
          title={copy.title}
          subtitle={copy.subtitle}
          className="mb-0"
        />

        <Link to="/seller/products">
          <Button variant="primary" size="sm">
            <Plus className="w-4 h-4" />
            <span>{copy.addProductQuick}</span>
          </Button>
        </Link>
      </div>

      <SellerStatsGrid
        totalSales={totalSales}
        activeOrdersCount={activeOrdersCount}
        productsCount={products.length}
        rating={4.9}
      />

      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-extrabold text-brand-dark">
          {copy.recentOrdersTitle}
        </h2>
        <Link
          to="/seller/orders"
          className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
        >
          <span>{copy.viewAllOrders}</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      <SellerOrdersTable
        orders={orders.slice(0, 3)}
        onStatusChange={updateOrderStatus}
      />
    </div>
  );
}

export default SellerOverview;
