import { Link } from 'react-router-dom';
import { Wallet, Truck, CheckCircle2, Star, ArrowLeft } from 'lucide-react';
import { useCourierStore } from '../../store/courierStore.js';
import { ar } from '../../content/ar.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { ShipmentCard } from '../../components/sections/courier/ShipmentCard.jsx';

export function CourierHome() {
  const { shipments, acceptShipment, rejectShipment, updateShipmentStatus } =
    useCourierStore();
  const copy = ar.courierPortal.home;

  const myShipments = shipments.filter((s) => s.assignedToMe);
  const activeShipments = myShipments.filter((s) => s.status !== 'delivered');
  const deliveredShipments = myShipments.filter((s) => s.status === 'delivered');
  const availableShipments = shipments.filter((s) => !s.assignedToMe);

  const totalEarnings = deliveredShipments.reduce(
    (sum, s) => sum + s.deliveryFee,
    0
  );
  const currentShipment =
    activeShipments.find((s) => s.status === 'on_the_way') || activeShipments[0];

  const stats = [
    {
      id: 'earnings',
      icon: Wallet,
      label: copy.stats.totalEarnings,
      value: formatPrice(totalEarnings),
    },
    {
      id: 'active',
      icon: Truck,
      label: copy.stats.activeShipments,
      value: formatNumber(activeShipments.length),
    },
    {
      id: 'delivered',
      icon: CheckCircle2,
      label: copy.stats.deliveredCount,
      value: formatNumber(deliveredShipments.length),
    },
    {
      id: 'rating',
      icon: Star,
      label: copy.stats.rating,
      value: formatNumber(4.9),
    },
  ];

  return (
    <div className="space-y-8">
      <SectionHeading title={copy.title} subtitle={copy.subtitle} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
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

      {/* Current Active Shipment */}
      <section>
        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-lg font-extrabold text-brand-dark">
            {copy.currentShipmentTitle}
          </h2>
          <Link
            to="/courier/shipments"
            className="inline-flex items-center gap-1 text-xs font-bold text-brand-primary hover:underline"
          >
            <span>{copy.viewAllShipments}</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
        </div>

        {currentShipment ? (
          <ShipmentCard
            shipment={currentShipment}
            highlighted
            onAccept={acceptShipment}
            onStatusChange={updateShipmentStatus}
          />
        ) : (
          <Card className="p-6 text-sm text-brand-muted">
            {copy.noCurrentShipment}
          </Card>
        )}
      </section>

      {/* Available Shipments */}
      {availableShipments.length > 0 && (
        <section>
          <h2 className="text-lg font-extrabold text-brand-dark mb-4">
            {copy.availableTitle} ({formatNumber(availableShipments.length)})
          </h2>
          <div className="space-y-4">
            {availableShipments.map((shipment) => (
              <ShipmentCard
                key={shipment.id}
                shipment={shipment}
                onAccept={acceptShipment}
                onReject={rejectShipment}
                onStatusChange={updateShipmentStatus}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default CourierHome;
