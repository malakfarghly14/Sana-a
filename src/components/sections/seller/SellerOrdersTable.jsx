import { MapPin, Truck } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { site } from '../../../config/site.js';
import { formatPrice, formatNumber } from '../../../utils/formatPrice.js';
import { useToastStore } from '../../../store/toastStore.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';
import { Button } from '../../ui/Button.jsx';
import { Select } from '../../ui/Select.jsx';

const STATUS_BADGE = {
  pending: 'warning',
  preparing: 'accent',
  ready_for_pickup: 'warning',
  shipped: 'primary',
  delivered: 'success',
};

export function SellerOrdersTable({ orders = [], onStatusChange }) {
  const copy = ar.sellerPortal.orders;
  const showToast = useToastStore((s) => s.showToast);

  const handleStatusUpdate = (order, nextStatus) => {
    onStatusChange(order.id, nextStatus);
    if (nextStatus === 'ready_for_pickup') {
      showToast({
        title: `تم إرسال الطلب ${order.orderNumber} إلى المندوبين (في انتظار المندوب)`,
      });
    }
  };

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const netAmount = Math.round(
          order.subtotal * (1 - site.commissionRate / 100)
        );
        return (
          <Card key={order.id} className="p-5 overflow-visible">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-4 border-b border-brand-border">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span
                    dir="ltr"
                    className="text-sm font-extrabold text-brand-dark block"
                  >
                    {order.orderNumber}
                  </span>
                  <span className="text-xs text-brand-muted">
                    {order.createdAt}
                  </span>
                </div>

                <div className="text-xs text-brand-textSecondary">
                  <span className="font-bold text-brand-dark">
                    {copy.customerLabel}: {order.customerName}
                  </span>
                  <span className="inline-flex items-center gap-1 mr-3 text-brand-muted">
                    <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{order.city}</span>
                  </span>
                </div>
              </div>

              <Badge variant={STATUS_BADGE[order.status] || 'neutral'} dot>
                {copy.statuses[order.status]}
              </Badge>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <ul className="space-y-1 text-sm">
                {order.items.map((item, idx) => (
                  <li key={idx} className="font-bold text-brand-dark">
                    • {item.name} (×{formatNumber(item.qty)}) —{' '}
                    <span className="text-brand-muted font-medium">
                      {formatPrice(item.price)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 w-full md:w-auto shrink-0">
                <div className="text-right">
                  <span className="text-[11px] text-brand-muted block">
                    {copy.netLabel}
                  </span>
                  <span className="text-base font-extrabold text-brand-success">
                    {formatPrice(netAmount)}
                  </span>
                </div>

                {(order.status === 'pending' || order.status === 'preparing') && (
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleStatusUpdate(order, 'ready_for_pickup')}
                    className="text-xs whitespace-nowrap"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    <span>إرسال للمندوبين</span>
                  </Button>
                )}

                <Select
                  value={order.status}
                  onChange={(nextStatus) => handleStatusUpdate(order, nextStatus)}
                  ariaLabel={copy.changeStatusLabel}
                  className="w-full sm:w-auto sm:min-w-[175px]"
                  options={Object.entries(copy.statuses).map(
                    ([value, label]) => ({ value, label })
                  )}
                />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default SellerOrdersTable;
