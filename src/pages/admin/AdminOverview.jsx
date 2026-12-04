import { Link } from 'react-router-dom';
import {
  TrendingUp,
  Percent,
  Users,
  Store,
  Truck,
  ShoppingBag,
  ArrowLeft,
} from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';

export function AdminOverview() {
  const { customers, sellers, couriers, orders, complaints } = useAdminStore();

  const totalGross = orders.reduce((sum, o) => sum + o.total, 0);
  const totalCommission = orders.reduce((sum, o) => sum + o.commission, 0);
  const openComplaints = complaints.filter((c) => c.status !== 'resolved').length;

  const stats = [
    { id: 'gross', icon: TrendingUp, label: 'إجمالي مبيعات المنصة', value: formatPrice(totalGross) },
    { id: 'comm', icon: Percent, label: 'أرباح عمولات المنصة', value: formatPrice(totalCommission) },
    { id: 'cust', icon: Users, label: 'إجمالي العملاء', value: formatNumber(customers.length) },
    { id: 'sell', icon: Store, label: 'الحرفيون والورش', value: formatNumber(sellers.length) },
    { id: 'cour', icon: Truck, label: 'المندوبون', value: formatNumber(couriers.length) },
    { id: 'ord', icon: ShoppingBag, label: 'إجمالي الطلبات', value: formatNumber(orders.length) },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          title="نظرة عامة على منصة صُنعة"
          subtitle="متابعة شاملة للمبيعات، المستخدمين، الطلبات، والشكاوى."
          className="mb-0"
        />
        <Link
          to="/admin/earnings"
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-primary px-4 py-2 text-xs font-extrabold text-brand-textLight hover:opacity-95 transition-opacity"
        >
          <span>صفحة الأرباح والسجلات الكاملة</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-brand-dark">
              أحدث الطلبات
            </h2>
            <Link
              to="/admin/orders"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
            >
              <span>كل الطلبات</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-brand-border">
            {orders.slice(0, 3).map((order) => (
              <div key={order.id} className="py-3 flex items-center justify-between text-xs">
                <div>
                  <span dir="ltr" className="font-extrabold text-brand-dark block">
                    {order.orderNumber}
                  </span>
                  <span className="text-brand-muted">
                    {order.customerName} ← {order.sellerName}
                  </span>
                </div>
                <span className="font-extrabold text-brand-primary">
                  {formatPrice(order.total)}
                </span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-extrabold text-brand-dark">
              الشكاوى النشطة ({formatNumber(openComplaints)})
            </h2>
            <Link
              to="/admin/complaints"
              className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
            >
              <span>إدارة الشكاوى</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-brand-border">
            {complaints.map((cmp) => (
              <div key={cmp.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                <div>
                  <p className="font-extrabold text-brand-dark">
                    {cmp.senderName} ({cmp.senderRole})
                  </p>
                  <p className="text-brand-muted mt-0.5 line-clamp-1">
                    {cmp.message}
                  </p>
                </div>
                <Badge
                  variant={cmp.status === 'resolved' ? 'success' : 'warning'}
                  dot
                >
                  {cmp.status === 'resolved' ? 'تم الحل' : 'مفتوحة'}
                </Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminOverview;
