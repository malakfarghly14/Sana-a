import { Truck } from 'lucide-react';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function CourierDashboard() {
  return (
    <div className="py-4">
      <EmptyState
        icon={Truck}
        title={ar.pages.courierDashboard.title}
        subtitle={`${ar.pages.courierDashboard.subtitle} — ${ar.common.comingSoon}`}
        actionLabel={ar.common.backHome}
        actionTo={routes.LANDING}
      />
    </div>
  );
}

export default CourierDashboard;
