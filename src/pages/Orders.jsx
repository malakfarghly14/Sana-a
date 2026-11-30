import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Package } from 'lucide-react';
import { useAuthStore } from '../store/authStore.js';
import { getMyOrders } from '../services/orderService.js';
import { routes } from '../config/routes.js';
import { ar } from '../content/ar.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { ProfileInfoCard } from '../components/sections/orders/ProfileInfoCard.jsx';
import { OrderStatusTabs } from '../components/sections/orders/OrderStatusTabs.jsx';
import { OrderCard } from '../components/sections/orders/OrderCard.jsx';
import { OrderDetailsModal } from '../components/sections/orders/OrderDetailsModal.jsx';

export function Orders() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return undefined;
    let active = true;
    getMyOrders()
      .then((data) => {
        if (active) setOrders(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setOrders([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return <Navigate to={routes.LOGIN} replace />;
  }

  const handleLogout = () => {
    logout();
    navigate(routes.HOME);
  };

  const filteredOrders = orders.filter((order) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') {
      return ['pending', 'approved', 'preparing', 'ready_for_pickup'].includes(order.status);
    }
    if (activeTab === 'shipping') {
      return ['shipping', 'shipped'].includes(order.status);
    }
    if (activeTab === 'completed') {
      return ['completed', 'delivered'].includes(order.status);
    }
    return order.status === activeTab;
  });

  return (
    <div className="container-app py-10 sm:py-14">
      <SectionHeading
        eyebrow={ar.pages.orders.eyebrow}
        title={ar.pages.orders.title}
        subtitle={ar.pages.orders.subtitle}
      />

      <ProfileInfoCard user={user} onLogout={handleLogout} />

      <h2 className="text-xl font-extrabold text-brand-dark mb-4">
        {ar.pages.orders.ordersSectionTitle}
      </h2>

      <OrderStatusTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalCount={orders.length}
      />

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((idx) => (
            <Skeleton key={idx} className="h-44 w-full rounded-xl" />
          ))}
        </div>
      ) : filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title={ar.pages.orders.emptyTitle}
          subtitle={ar.pages.orders.emptySubtitle}
          actionLabel={ar.pages.cart.browseCta}
          actionTo={routes.PRODUCTS}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              onViewDetails={setSelectedOrder}
            />
          ))}
        </div>
      )}

      <OrderDetailsModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}

export default Orders;
