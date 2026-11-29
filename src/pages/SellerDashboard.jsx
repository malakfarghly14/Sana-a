import { Store } from 'lucide-react';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function SellerDashboard() {
  return (
    <div className="container-app py-12 sm:py-16">
      <EmptyState
        icon={Store}
        title={ar.pages.sellerDashboard.title}
        subtitle={`${ar.pages.sellerDashboard.subtitle} — ${ar.common.comingSoon}`}
        actionLabel={ar.common.backHome}
        actionTo={routes.HOME}
      />
    </div>
  );
}

export default SellerDashboard;
