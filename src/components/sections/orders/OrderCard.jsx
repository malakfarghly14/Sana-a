import { ArrowLeft } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatPrice, formatNumber } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';

const STATUS_VARIANT = {
  pending: 'warning',
  approved: 'success',
  preparing: 'warning',
  ready_for_pickup: 'accent',
  shipped: 'accent',
  shipping: 'accent',
  delivered: 'success',
  completed: 'success',
  cancelled: 'danger',
};

function getItemsCountLabel(count) {
  if (count === 1) return ar.pages.orders.onePiece;
  if (count === 2) return ar.pages.orders.twoPieces;
  return `${formatNumber(count)} ${ar.pages.orders.manyPiecesSuffix}`;
}

export function OrderCard({ order, onViewDetails }) {
  const statusLabel = ar.pages.orders.statuses[order.status] || order.status;
  const badgeVariant = STATUS_VARIANT[order.status] || 'neutral';

  return (
    <Card className="overflow-hidden">
      {/* Top row: Order number + Status */}
      <div className="px-6 py-4 flex items-center justify-between gap-4 border-b border-brand-border">
        <div className="text-right">
          <p className="text-[11px] text-brand-muted mb-0.5">
            {ar.pages.orders.orderNumberLabel}
          </p>
          <p dir="ltr" className="text-sm font-extrabold text-brand-dark text-right">
            {order.orderNumber}
          </p>
        </div>

        <Badge variant={badgeVariant} dot>
          {statusLabel}
        </Badge>
      </div>

      {/* Middle row: Thumbnails + items count/date + total */}
      <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center -space-x-3 space-x-reverse shrink-0">
            {order.thumbnails?.slice(0, 2).map((src, idx) => (
              <img
                key={idx}
                src={src}
                alt={order.orderNumber}
                loading="lazy"
                className="w-14 h-14 rounded-md object-cover border-2 border-brand-surface bg-brand-cream"
              />
            ))}
          </div>

          <div className="text-right">
            <p className="text-sm font-extrabold text-brand-dark">
              {getItemsCountLabel(order.itemsCount)}
            </p>
            <p className="text-xs text-brand-muted mt-0.5">{order.createdAt}</p>
          </div>
        </div>

        <div className="text-right sm:text-left">
          <p className="text-[11px] text-brand-muted mb-0.5">
            {ar.pages.orders.totalLabel}
          </p>
          <p className="text-base font-extrabold text-brand-dark">
            {formatPrice(order.totalPrice)}
          </p>
        </div>
      </div>

      {/* Bottom row: View details */}
      <div className="px-6 py-3 border-t border-brand-border flex justify-center">
        <button
          type="button"
          onClick={() => onViewDetails(order)}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-primary hover:text-brand-primaryHover transition-colors cursor-pointer"
        >
          <span>{ar.pages.orders.viewDetails}</span>
          <ArrowLeft className="w-3.5 h-3.5" />
        </button>
      </div>
    </Card>
  );
}

export default OrderCard;
