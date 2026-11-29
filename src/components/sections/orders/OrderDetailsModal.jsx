import { Store, MapPin } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatPrice, formatNumber } from '../../../utils/formatPrice.js';
import { Modal } from '../../ui/Modal.jsx';

export function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      title={`${ar.pages.orders.detailsTitle} ${order.orderNumber}`}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs text-brand-muted bg-brand-cream p-3 rounded-md">
          <MapPin className="w-4 h-4 text-brand-primary shrink-0" />
          <span>
            {ar.pages.orders.shippingAddressLabel}:{' '}
            <strong className="text-brand-dark">{order.shippingAddress}</strong>
          </span>
        </div>

        <div className="space-y-2.5">
          {order.sellerBreakdown?.map((entry, idx) => (
            <div
              key={idx}
              className="p-3 rounded-md border border-brand-border flex items-center justify-between gap-3"
            >
              <div>
                <p className="text-xs font-bold text-brand-primary inline-flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" />
                  <span>{entry.sellerName}</span>
                </p>
                <p className="text-sm font-bold text-brand-dark mt-0.5">
                  {entry.itemName} (×{formatNumber(entry.qty)})
                </p>
              </div>
              <span className="text-sm font-extrabold text-brand-dark shrink-0">
                {formatPrice(entry.subtotal)}
              </span>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-brand-border flex items-center justify-between text-sm font-extrabold text-brand-dark">
          <span>{ar.pages.orders.totalLabel}</span>
          <span>{formatPrice(order.totalPrice)}</span>
        </div>
      </div>
    </Modal>
  );
}

export default OrderDetailsModal;
