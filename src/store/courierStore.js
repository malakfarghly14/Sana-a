import { create } from 'zustand';
import {
  getCourierOverview,
  getCourierShipments,
  respondCourierRequest,
  updateCourierShipmentStatus,
  getCourierEarnings,
  payCourierSettlement,
  updateCourierProfile,
} from '../services/courierService.js';
import { getMediaUrl } from '../services/mediaService.js';
import { login as loginApi } from '../services/authService.js';

function mapOrderToShipment(o, assignedToMe = true) {
  const statusMap = {
    pending: 'available',
    ready_for_pickup: 'available',
    shipping: 'on_the_way',
    delivered: 'delivered',
  };
  return {
    id: o.id,
    orderNumber: o.order_number,
    workshopName: 'ورشة صُنعة',
    pickupAddress: 'مقر الورشة',
    customerName: o.customer_name || 'عميل',
    customerPhone: o.customer_phone || '',
    deliveryAddress: o.shipping_address || '—',
    itemsSummary: `طلب ${o.order_number}`,
    paymentType: o.payment_method === 'cash_on_delivery' ? 'cod' : 'paid',
    codAmount: o.payment_method === 'cash_on_delivery' ? Number(o.total_price || 0) : 0,
    deliveryFee: Number(o.courier_fee || 50),
    status: assignedToMe
      ? statusMap[o.status] || 'heading_to_pickup'
      : 'available',
    assignedToMe,
    createdAt: o.created_at || '',
  };
}

export const useCourierStore = create((set) => ({
  shipments: [],
  settlements: [],
  profile: {
    name: '',
    email: '',
    phone: '',
    city: '',
    vehicleType: '',
    nationalId: '',
    avatar: null,
    vehicleImage: null,
    nationalIdImage: null,
  },
  isLoading: false,

  fetchCourierDashboard: async () => {
    set({ isLoading: true });
    try {
      if (!localStorage.getItem('sonaa_token')) {
        try {
          const rawUser = localStorage.getItem('sonaa_auth_user');
          const parsedUser = rawUser ? JSON.parse(rawUser) : null;
          if (parsedUser?.email && parsedUser?.role === 'courier') {
            const authRes = await loginApi({
              email: parsedUser.email,
              password: '123456',
            });
            if (authRes?.token) {
              localStorage.setItem('sonaa_token', authRes.token);
            }
          }
        } catch {
          // Ignore
        }
      }

      const [overview, shipments, settlements] = await Promise.all([
        getCourierOverview().catch(() => null),
        getCourierShipments().catch(() => []),
        getCourierEarnings().catch(() => []),
      ]);

      const c = overview?.courier;
      const pending = (overview?.pendingRequests || []).map((o) =>
        mapOrderToShipment(o, false)
      );
      const mine = (Array.isArray(shipments) ? shipments : []).map((o) =>
        mapOrderToShipment(o, true)
      );

      set({
        shipments: [...pending, ...mine],
        settlements: (Array.isArray(settlements) ? settlements : []).map((st) => ({
          id: st.id,
          period: st.period_label,
          deliveriesCount: Number(st.deliveries_count || 0),
          totalDeliveryFees: Number(st.total_delivery_fees || 0),
          platformRate: Number(st.platform_rate || 5),
          commissionDue: Number(st.commission_due || 0),
          paidAmount: Number(st.paid_amount || 0),
          status: st.status || 'unpaid',
          paymentMethod: st.payment_method || '—',
          referenceCode: st.reference_code || '—',
          receiptUrl: getMediaUrl(st.receipt_file_id),
          paidAt: st.paid_at || null,
        })),
        ...(c
          ? {
              profile: {
                name: c.name || '',
                email: c.email || '',
                phone: c.phone || '',
                city: c.city || '',
                vehicleType: c.vehicle_type || '',
                nationalId: c.national_id || '',
                avatar: getMediaUrl(c.avatar_file_id),
                vehicleImage: getMediaUrl(c.vehicle_image_file_id),
                nationalIdImage: getMediaUrl(c.national_id_file_id),
              },
            }
          : {}),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  acceptShipment: async (shipmentId) => {
    set((state) => ({
      shipments: state.shipments.map((s) =>
        s.id === shipmentId
          ? { ...s, assignedToMe: true, status: 'heading_to_pickup' }
          : s
      ),
    }));
    await respondCourierRequest(shipmentId, 'accepted').catch(() => {});
  },

  rejectShipment: async (shipmentId) => {
    set((state) => ({
      shipments: state.shipments.filter((s) => s.id !== shipmentId),
    }));
    await respondCourierRequest(shipmentId, 'rejected').catch(() => {});
  },

  updateShipmentStatus: async (shipmentId, status) => {
    set((state) => ({
      shipments: state.shipments.map((s) =>
        s.id === shipmentId ? { ...s, status } : s
      ),
    }));
    const backendStatus = status === 'delivered' ? 'delivered' : 'shipping';
    await updateCourierShipmentStatus(shipmentId, backendStatus).catch(() => {});
  },

  updateProfile: async (payload) => {
    set((state) => ({
      profile: { ...state.profile, ...payload },
    }));
    await updateCourierProfile(payload).catch(() => {});
  },

  payPlatformCommission: async (settlementId, paymentMethod, receiptFileId = null) => {
    const updated = await payCourierSettlement(settlementId, paymentMethod, receiptFileId);
    const resolvedReceipt = getMediaUrl(updated?.receipt_file_id || receiptFileId);
    set((state) => ({
      settlements: state.settlements.map((st) =>
        st.id === settlementId
          ? {
              ...st,
              paidAmount: st.commissionDue,
              status: 'paid',
              paymentMethod,
              referenceCode: updated?.reference_code || st.referenceCode,
              receiptUrl: resolvedReceipt || st.receiptUrl,
              paidAt: updated?.paid_at || 'الآن',
            }
          : st
      ),
    }));
  },
}));

export default useCourierStore;
