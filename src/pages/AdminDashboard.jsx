import { Shield } from 'lucide-react';
import { ar } from '../content/ar.js';
import { routes } from '../config/routes.js';
import { EmptyState } from '../components/ui/EmptyState.jsx';

export function AdminDashboard() {
  return (
    <div className="container-app py-12 sm:py-16">
      <EmptyState
        icon={Shield}
        title={ar.pages.adminDashboard.title}
        subtitle={`${ar.pages.adminDashboard.subtitle} — ${ar.common.comingSoon}`}
        actionLabel={ar.common.backHome}
        actionTo={routes.HOME}
      />
    </div>
  );
}

export default AdminDashboard;
