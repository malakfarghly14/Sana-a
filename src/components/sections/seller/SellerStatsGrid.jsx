import { TrendingUp, ShoppingBag, Package, Star } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatPrice, formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';

export function SellerStatsGrid({
  totalSales = 0,
  activeOrdersCount = 0,
  productsCount = 0,
  rating = 4.9,
}) {
  const copy = ar.sellerPortal.overview.stats;

  const stats = [
    {
      id: 'sales',
      icon: TrendingUp,
      label: copy.totalSales,
      value: formatPrice(totalSales),
    },
    {
      id: 'orders',
      icon: ShoppingBag,
      label: copy.activeOrders,
      value: formatNumber(activeOrdersCount),
    },
    {
      id: 'products',
      icon: Package,
      label: copy.productsCount,
      value: formatNumber(productsCount),
    },
    {
      id: 'rating',
      icon: Star,
      label: copy.rating,
      value: formatNumber(rating),
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.id} className="p-5 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-brand-muted mb-0.5">
                {stat.label}
              </p>
              <p className="text-xl font-extrabold text-brand-dark">
                {stat.value}
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default SellerStatsGrid;
