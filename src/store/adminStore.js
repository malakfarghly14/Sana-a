import { create } from 'zustand';
import { adminService } from '../services/adminService.js';
import { getMediaUrl } from '../services/mediaService.js';
import { login as loginApi } from '../services/authService.js';

function mapCustomer(c) {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone || '—',
    city: c.city || '—',
    ordersCount: Number(c.orders_count ?? c.ordersCount ?? 0),
    totalSpent: Number(c.total_spent ?? c.totalSpent ?? 0),
    status: c.status || 'active',
  };
}

function mapSeller(s) {
  const logo = s.logo || getMediaUrl(s.logo_file_id);
  return {
    id: s.id,
    storeName: s.store_name || s.storeName,
    ownerName: s.owner_name || s.ownerName,
    email: s.email,
    phone: s.phone || '—',
    city: s.city || '—',
    specialty: s.specialty || '',
    description: s.description || '',
    logo,
    sampleImages: logo ? [logo] : [],
    submittedAt: s.submitted_at || '',
    productsCount: Number(s.products_count ?? s.productsCount ?? 0),
    totalSales: Number(s.total_sales ?? s.totalSales ?? 0),
    status: s.status || 'pending',
  };
}

function mapCourier(c) {
  return {
    id: c.id,
    name: c.name,
    email: c.email,
    phone: c.phone || '—',
    city: c.city || '—',
    vehicleType: c.vehicle_type || c.vehicleType || '',
    nationalId: c.national_id || c.nationalId || '',
    avatar: c.avatar || getMediaUrl(c.avatar_file_id),
    vehicleImage: c.vehicleImage || getMediaUrl(c.vehicle_image_file_id),
    nationalIdImage: c.nationalIdImage || getMediaUrl(c.national_id_file_id),
    submittedAt: c.submitted_at || '',
    tripsCount: Number(c.trips_count ?? c.tripsCount ?? 0),
    status: c.status || 'pending',
  };
}

function mapOrder(o) {
  return {
    id: o.id,
    orderNumber: o.order_number || o.orderNumber,
    customerName: o.customer_name || o.customerName || 'عميل',
    sellerName: o.seller_name || o.sellerName || 'متعدد الورش',
    courierName: o.courier_name || o.courierName || '—',
    total: Number(o.total_price ?? o.total ?? 0),
    commission: Number(o.platform_commission ?? o.commission ?? 0),
    status: o.status || 'pending',
    createdAt: o.created_at || o.createdAt || '',
  };
}

function mapOffer(o) {
  return {
    id: o.id,
    code: o.code,
    discountLabel: o.discount_label || o.discountLabel,
    usageCount: Number(o.usage_count ?? o.usageCount ?? 0),
    maxUses: o.max_uses !== undefined ? o.max_uses : o.maxUses ?? null,
    active: Boolean(o.active),
  };
}

export const useAdminStore = create((set) => ({
  customers: [],
  sellers: [],
  couriers: [],
  orders: [],
  offers: [],
  topProducts: [],
  sellerSettlements: [],
  courierSettlements: [],
  financialLogs: [],
  complaints: [],
  sentNotifications: [],
  admins: [],
  isLoading: false,

  fetchAdminDashboard: async () => {
    set({ isLoading: true });
    try {
      // Ensure JWT token exists if user had an older local session before backend auth
      if (!localStorage.getItem('sonaa_token')) {
        try {
          const rawUser = localStorage.getItem('sonaa_auth_user');
          const parsedUser = rawUser ? JSON.parse(rawUser) : null;
          if (parsedUser?.email && parsedUser?.role === 'admin') {
            const authRes = await loginApi({
              email: parsedUser.email,
              password: '123456',
            });
            if (authRes?.token) {
              localStorage.setItem('sonaa_token', authRes.token);
            }
          }
        } catch {
          // Ignore and proceed; user can re-login if custom password
        }
      }

      const [
        customers,
        sellers,
        couriers,
        orders,
        offers,
        earnings,
        complaints,
        broadcasts,
        team,
      ] = await Promise.all([
        adminService.getCustomers().catch(() => []),
        adminService.getSellers().catch(() => []),
        adminService.getCouriers().catch(() => []),
        adminService.getOrders().catch(() => []),
        adminService.getOffers().catch(() => []),
        adminService.getEarnings().catch(() => null),
        adminService.getComplaints().catch(() => []),
        adminService.getBroadcasts().catch(() => []),
        adminService.getTeam().catch(() => []),
      ]);

      set({
        customers: (customers || []).map(mapCustomer),
        sellers: (sellers || []).map(mapSeller),
        couriers: (couriers || []).map(mapCourier),
        orders: (orders || []).map(mapOrder),
        offers: (offers || []).map(mapOffer),
        topProducts: (earnings?.topProducts || []).map((p) => ({
          id: p.id,
          name: p.name,
          sellerName: p.seller_name || '',
          image: getMediaUrl(p.primary_image_file_id),
          price: Number(p.price || 0),
          unitsSold: Number(p.units_sold || 0),
          revenue: Number(p.revenue || 0),
          platformFee: Math.round(Number(p.revenue || 0) * 0.1),
        })),
        sellerSettlements: (earnings?.sellerSettlements || []).map((s) => ({
          id: s.id,
          sellerId: s.seller_id,
          storeName: s.store_name,
          ownerName: s.owner_name,
          logo: getMediaUrl(s.logo_file_id),
          period: s.period_label,
          totalSales: Number(s.total_sales || 0),
          commissionRate: Number(s.commission_rate || 10),
          commissionDue: Number(s.commission_due || 0),
          paidAmount: Number(s.paid_amount || 0),
          status: s.status,
          paidAt: s.paid_at,
          paymentMethod: s.payment_method || '—',
          referenceCode: s.reference_code,
          receiptUrl: getMediaUrl(s.receipt_file_id),
          ordersCount: Number(s.orders_count || 0),
        })),
        courierSettlements: (earnings?.courierSettlements || []).map((c) => ({
          id: c.id,
          courierId: c.courier_id,
          courierName: c.courier_name,
          avatar: getMediaUrl(c.avatar_file_id),
          city: c.city,
          period: c.period_label,
          deliveriesCount: Number(c.deliveries_count || 0),
          totalDeliveryFees: Number(c.total_delivery_fees || 0),
          platformRate: Number(c.platform_rate || 15),
          commissionDue: Number(c.commission_due || 0),
          paidAmount: Number(c.paid_amount || 0),
          status: c.status,
          paidAt: c.paid_at,
          paymentMethod: c.payment_method || '—',
          referenceCode: c.reference_code,
          receiptUrl: getMediaUrl(c.receipt_file_id),
        })),
        financialLogs: (earnings?.financialLogs || []).map((l) => ({
          id: l.id,
          date: l.created_at,
          reference: l.reference_code,
          partyName: l.party_name,
          partyType: l.party_type === 'seller' ? 'ورشة' : 'مندوب',
          description: l.description,
          grossAmount: Number(l.gross_amount || 0),
          platformShare: Number(l.platform_share || 0),
          status: l.status,
          paymentMethod: l.payment_method || '—',
        })),
        complaints: (complaints || []).map((cmp) => ({
          id: cmp.id,
          customerId: cmp.customer_id,
          senderName: cmp.sender_name || cmp.customer_name || 'عميل',
          senderRole: cmp.sender_role || 'عميل',
          type: cmp.type || cmp.subject,
          orderNumber: cmp.order_number,
          message: cmp.message || cmp.description,
          status: cmp.status,
          adminReply: cmp.admin_reply || '',
          createdAt: cmp.created_at,
        })),
        sentNotifications: (broadcasts || []).map((b) => ({
          id: b.id,
          target: b.target_audience,
          title: b.title,
          message: b.message,
          createdAt: b.created_at,
        })),
        admins: (team || []).map((a) => ({
          id: a.id,
          name: a.name,
          email: a.email,
          phone: a.phone || '—',
          adminLevel: a.admin_level,
          roleLabel: a.role_label,
          status: a.status,
          joinedAt: a.created_at,
        })),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  toggleCustomerBlock: async (id) => {
    set((state) => ({
      customers: state.customers.map((c) =>
        c.id === id
          ? { ...c, status: c.status === 'active' ? 'blocked' : 'active' }
          : c
      ),
    }));
    await adminService.toggleCustomerBlock(id);
  },

  updateSellerStatus: async (id, status) => {
    set((state) => ({
      sellers: state.sellers.map((s) => (s.id === id ? { ...s, status } : s)),
    }));
    await adminService.updateSellerStatus(id, status);
  },

  updateCourierStatus: async (id, status) => {
    set((state) => ({
      couriers: state.couriers.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
    await adminService.updateCourierStatus(id, status);
  },

  updateOrderStatus: async (id, status) => {
    set((state) => ({
      orders: state.orders.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
    await adminService.updateOrderStatus(id, status);
  },

  addOffer: async (payload) => {
    const parsedMax =
      payload.maxUses !== '' && payload.maxUses !== null && payload.maxUses !== undefined
        ? Math.max(1, Number(payload.maxUses))
        : null;
    const res = await adminService.createOffer({
      code: payload.code.toUpperCase(),
      discountLabel: payload.discountLabel,
      maxUses: parsedMax,
    });
    set((state) => ({
      offers: [
        {
          id: res?.id || `off_${Date.now()}`,
          code: payload.code.toUpperCase(),
          discountLabel: payload.discountLabel,
          usageCount: 0,
          maxUses: Number.isFinite(parsedMax) ? parsedMax : null,
          active: true,
        },
        ...state.offers,
      ],
    }));
  },

  toggleOffer: async (id) => {
    set((state) => ({
      offers: state.offers.map((o) =>
        o.id === id ? { ...o, active: !o.active } : o
      ),
    }));
    await adminService.toggleOffer(id);
  },

  deleteOffer: async (id) => {
    set((state) => ({
      offers: state.offers.filter((o) => o.id !== id),
    }));
    await adminService.deleteOffer(id);
  },

  markSellerSettlementPaid: async (id, paymentMethod = 'تحويل بنكي') => {
    await adminService.markSellerSettlementPaid(id, paymentMethod);
    set((state) => {
      const target = state.sellerSettlements.find((s) => s.id === id);
      if (!target) return state;
      const remaining = Math.max(0, target.commissionDue - target.paidAmount);
      const ref = `TXN-${String(Date.now()).slice(-5)}`;
      const today = '٢٠٢٦/١١/٢٩';
      return {
        sellerSettlements: state.sellerSettlements.map((s) =>
          s.id === id
            ? {
                ...s,
                paidAmount: s.commissionDue,
                status: 'paid',
                paidAt: today,
                paymentMethod,
                referenceCode: ref,
              }
            : s
        ),
        financialLogs: [
          {
            id: `log_${Date.now()}`,
            date: `${today} - الآن`,
            reference: ref,
            partyName: target.storeName,
            partyType: 'ورشة',
            description: `تحصيل عمولة المنصة (${target.commissionRate}٪) بالكامل`,
            grossAmount: target.totalSales,
            platformShare: remaining || target.commissionDue,
            status: 'paid',
            paymentMethod,
          },
          ...state.financialLogs,
        ],
      };
    });
  },

  markCourierSettlementPaid: async (id, paymentMethod = 'إنستاباي') => {
    await adminService.markCourierSettlementPaid(id, paymentMethod);
    set((state) => {
      const target = state.courierSettlements.find((c) => c.id === id);
      if (!target) return state;
      const remaining = Math.max(0, target.commissionDue - target.paidAmount);
      const ref = `IPA-${String(Date.now()).slice(-5)}`;
      const today = '٢٠٢٦/١١/٢٩';
      return {
        courierSettlements: state.courierSettlements.map((c) =>
          c.id === id
            ? {
                ...c,
                paidAmount: c.commissionDue,
                status: 'paid',
                paidAt: today,
                paymentMethod,
                referenceCode: ref,
              }
            : c
        ),
        financialLogs: [
          {
            id: `log_${Date.now()}`,
            date: `${today} - الآن`,
            reference: ref,
            partyName: target.courierName,
            partyType: 'مندوب',
            description: `تحصيل نسبة المنصة (${target.platformRate}٪) عن ${target.deliveriesCount} توصيلة`,
            grossAmount: target.totalDeliveryFees,
            platformShare: remaining || target.commissionDue,
            status: 'paid',
            paymentMethod,
          },
          ...state.financialLogs,
        ],
      };
    });
  },

  updateComplaintStatus: async (id, status) => {
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c.id === id ? { ...c, status } : c
      ),
    }));
    await adminService.updateComplaint(id, { status });
  },

  replyToComplaint: async (id, adminReply) => {
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c.id === id ? { ...c, adminReply, status: 'resolved' } : c
      ),
    }));
    await adminService.updateComplaint(id, { adminReply, status: 'resolved' });
  },

  sendNotification: async ({ target, title, message }) => {
    const res = await adminService.sendBroadcast({
      targetAudience: target,
      title,
      message,
    });
    set((state) => ({
      sentNotifications: [
        {
          id: res?.id || `snt_${Date.now()}`,
          target,
          title,
          message,
          createdAt: 'الآن',
        },
        ...state.sentNotifications,
      ],
    }));
  },

  updateAdminProfile: (id, updates) =>
    set((state) => ({
      admins: state.admins.map((a) => (a.id === id ? { ...a, ...updates } : a)),
    })),

  addAdmin: async ({ name, email, phone, password, roleLabel }) => {
    const res = await adminService.createAdmin({
      name,
      email,
      phone,
      password: password || '123456',
      roleLabel,
    });
    set((state) => ({
      admins: [
        ...state.admins,
        {
          id: res?.id || `adm_${Date.now()}`,
          name,
          email,
          phone,
          adminLevel: 'admin',
          roleLabel: roleLabel || 'أدمن منصة',
          status: 'active',
          joinedAt: 'الآن',
        },
      ],
    }));
  },

  toggleAdminStatus: async (id) => {
    set((state) => ({
      admins: state.admins.map((a) =>
        a.id === id && a.adminLevel !== 'head'
          ? { ...a, status: a.status === 'active' ? 'suspended' : 'active' }
          : a
      ),
    }));
    await adminService.toggleAdminStatus(id);
  },

  deleteAdmin: async (id) => {
    set((state) => ({
      admins: state.admins.filter(
        (a) => !(a.id === id && a.adminLevel !== 'head')
      ),
    }));
    await adminService.deleteAdmin(id);
  },
}));

export default useAdminStore;
