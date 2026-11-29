import { MapPin, Store, Phone, MessageCircle, CheckCircle2, XCircle } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { formatPrice } from '../../../utils/formatPrice.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';
import { Button } from '../../ui/Button.jsx';
import { Select } from '../../ui/Select.jsx';

const STATUS_BADGE = {
  available: 'warning',
  heading_to_pickup: 'accent',
  picked_up: 'accent',
  on_the_way: 'primary',
  delivered: 'success',
};

function toWhatsAppUrl(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  const intl = digits.startsWith('0') ? `2${digits}` : digits;
  return `https://wa.me/${intl}`;
}

export function ShipmentCard({
  shipment,
  highlighted = false,
  onAccept,
  onReject,
  onStatusChange,
}) {
  const copy = ar.courierPortal.shipments;
  const activeStatuses = ['heading_to_pickup', 'picked_up', 'on_the_way', 'delivered'];

  return (
    <Card
      className={`p-5 overflow-visible ${
        highlighted ? 'border-brand-primary/50 ring-1 ring-brand-primary/20' : ''
      }`}
    >
      {/* Header row */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-brand-border">
        <div className="flex items-center gap-3">
          <span dir="ltr" className="text-sm font-extrabold text-brand-dark">
            {shipment.orderNumber}
          </span>
          <span className="text-xs text-brand-muted">{shipment.createdAt}</span>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="neutral">
            {copy.feeLabel}{' '}
            <strong className="text-brand-success">
              {formatPrice(shipment.deliveryFee)}
            </strong>
          </Badge>
          <Badge variant={STATUS_BADGE[shipment.status] || 'neutral'} dot>
            {copy.statuses[shipment.status]}
          </Badge>
        </div>
      </div>

      {/* Route: Pickup & Delivery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg bg-brand-cream/70 border border-brand-border/80 p-3.5">
          <p className="text-[11px] font-bold text-brand-muted inline-flex items-center gap-1.5 mb-1">
            <Store className="w-3.5 h-3.5 text-brand-primary" />
            <span>{copy.pickupLabel}</span>
          </p>
          <p className="text-sm font-extrabold text-brand-dark">
            {shipment.workshopName}
          </p>
          <p className="text-xs text-brand-textSecondary mt-0.5">
            {shipment.pickupAddress}
          </p>
        </div>

        <div className="rounded-lg bg-brand-cream/70 border border-brand-border/80 p-3.5">
          <p className="text-[11px] font-bold text-brand-muted inline-flex items-center gap-1.5 mb-1">
            <MapPin className="w-3.5 h-3.5 text-brand-primary" />
            <span>{copy.deliverToLabel}</span>
          </p>
          <p className="text-sm font-extrabold text-brand-dark">
            {shipment.customerName}
          </p>
          <p className="text-xs text-brand-textSecondary mt-0.5">
            {shipment.deliveryAddress}
          </p>
        </div>
      </div>

      {/* Items & Payment */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-brand-border text-xs mb-4">
        <span className="font-bold text-brand-dark">{shipment.itemsSummary}</span>
        {shipment.paymentType === 'cod' ? (
          <Badge variant="warning">
            {copy.codLabel} {formatPrice(shipment.codAmount)}
          </Badge>
        ) : (
          <Badge variant="success">{copy.prepaidLabel}</Badge>
        )}
      </div>

      {/* Footer Actions: Contact Customer + Accept / Change Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <a href={`tel:${shipment.customerPhone}`}>
            <Button variant="secondary" size="sm" className="text-xs">
              <Phone className="w-3.5 h-3.5 text-brand-primary" />
              <span>{copy.callButton}</span>
            </Button>
          </a>

          <a
            href={toWhatsAppUrl(shipment.customerPhone)}
            target="_blank"
            rel="noreferrer"
          >
            <Button
              variant="secondary"
              size="sm"
              className="text-xs border-brand-success/40 text-brand-success hover:bg-brand-successBg"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{copy.whatsappButton}</span>
            </Button>
          </a>
        </div>

        {!shipment.assignedToMe ? (
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onReject?.(shipment.id)}
              className="flex-1 sm:flex-initial text-brand-danger border-brand-danger/40 hover:bg-brand-dangerBg"
            >
              <XCircle className="w-4 h-4" />
              <span>{copy.rejectButton}</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => onAccept(shipment.id)}
              className="flex-1 sm:flex-initial"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{copy.acceptButton}</span>
            </Button>
          </div>
        ) : (
          <Select
            value={shipment.status}
            onChange={(nextStatus) => onStatusChange(shipment.id, nextStatus)}
            ariaLabel={copy.statusLabel}
            className="w-full sm:w-auto sm:min-w-[190px]"
            options={activeStatuses.map((key) => ({
              value: key,
              label: copy.statuses[key],
            }))}
          />
        )}
      </div>
    </Card>
  );
}

export default ShipmentCard;
