import { useAdminStore } from '../../store/adminStore.js';
import { formatPrice } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Select } from '../../components/ui/Select.jsx';

const ORDER_STATUSES = [
  { value: 'pending', label: 'قيد المراجعة' },
  { value: 'shipping', label: 'جاري التوصيل' },
  { value: 'delivered', label: 'مكتمل' },
  { value: 'cancelled', label: 'ملغي' },
];

const STATUS_BADGE = {
  pending: 'warning',
  shipping: 'accent',
  delivered: 'success',
  cancelled: 'danger',
};

export function AdminOrders() {
  const { orders, updateOrderStatus } = useAdminStore();

  return (
    <div className="space-y-6">
      <SectionHeading
        title="إدارة طلبات المنصة"
        subtitle="متابعة جميع الطلبات بين العملاء والورش والمندوبين وتغيير حالتها."
      />

      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="p-5 overflow-visible">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-brand-border">
              <div className="flex items-center gap-3">
                <span dir="ltr" className="text-sm font-extrabold text-brand-dark">
                  {order.orderNumber}
                </span>
                <span className="text-xs text-brand-muted">{order.createdAt}</span>
              </div>
              <Badge variant={STATUS_BADGE[order.status] || 'neutral'} dot>
                {ORDER_STATUSES.find((s) => s.value === order.status)?.label}
              </Badge>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="text-xs space-y-1">
                <p className="font-bold text-brand-dark">
                  العميل: {order.customerName} · الورشة: {order.sellerName}
                </p>
                <p className="text-brand-muted">
                  المندوب: {order.courierName} · الإجمالي:{' '}
                  <strong className="text-brand-dark">{formatPrice(order.total)}</strong> ·
                  عمولة المنصة:{' '}
                  <strong className="text-brand-success">
                    {formatPrice(order.commission)}
                  </strong>
                </p>
              </div>

              <Select
                value={order.status}
                onChange={(nextStatus) => updateOrderStatus(order.id, nextStatus)}
                options={ORDER_STATUSES}
                className="w-full sm:w-auto sm:min-w-[170px]"
              />
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

export default AdminOrders;
