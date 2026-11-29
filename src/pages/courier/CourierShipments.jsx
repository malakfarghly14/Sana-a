import { useState } from 'react';
import { Truck } from 'lucide-react';
import { useCourierStore } from '../../store/courierStore.js';
import { ar } from '../../content/ar.js';
import { cn } from '../../utils/cn.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';
import { ShipmentCard } from '../../components/sections/courier/ShipmentCard.jsx';

export function CourierShipments() {
  const { shipments, acceptShipment, rejectShipment, updateShipmentStatus } =
    useCourierStore();
  const [activeTab, setActiveTab] = useState('all');
  const copy = ar.courierPortal.shipments;

  const filtered = shipments.filter((s) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'available') return !s.assignedToMe;
    if (activeTab === 'active') return s.assignedToMe && s.status !== 'delivered';
    if (activeTab === 'delivered') return s.status === 'delivered';
    return true;
  });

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

      {filtered.length === 0 ? (
        <EmptyState icon={Truck} title={ar.common.empty} />
      ) : (
        <div className="space-y-4">
          {filtered.map((shipment) => (
            <ShipmentCard
              key={shipment.id}
              shipment={shipment}
              onAccept={acceptShipment}
              onReject={rejectShipment}
              onStatusChange={updateShipmentStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default CourierShipments;
