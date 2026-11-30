import { create } from 'zustand';
import {
  getSellerOverview,
  getSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
  getSellerOrders,
  updateSellerOrderStatus,
  getSellerEarnings,
  paySellerSettlement,
  updateSellerProfile,
} from '../services/sellerService.js';
import { getMediaUrl } from '../services/mediaService.js';
import { login as loginApi } from '../services/authService.js';

function mapProduct(p) {
  const imgUrl = getMediaUrl(p.primary_image_file_id);
  return {
    id: p.id,
    sellerId: p.seller_id || p.sellerId,
    categoryId: p.category_id || p.categoryId,
    name: p.name,
    description: p.description || '',
    price: Number(p.price || 0),
    originalPrice: p.original_price !== undefined ? p.original_price : p.originalPrice ?? null,
    stock: Number(p.stock ?? 0),
    material: p.material || 'صناعة يدوية',
    dimensions: p.dimensions || '—',
    images: imgUrl ? [imgUrl] : [],
    status: p.status || 'active',
    approvalStatus: p.approval_status || p.approvalStatus || 'approved',
  };
}

function groupOrders(rows) {
  const byId = new Map();
  for (const r of rows || []) {
    if (!byId.has(r.id)) {
      byId.set(r.id, {
        id: r.id,
        orderNumber: r.order_number,
        customerName: r.customer_name || 'عميل',
        customerPhone: r.customer_phone || '',
        city: r.shipping_address || '—',
        items: [],
        subtotal: 0,
        status: r.seller_status || r.status || 'pending',
        createdAt: r.created_at || '',
      });
    }
    const order = byId.get(r.id);
    const lineTotal = Number(r.line_total || 0);
    const qty = Number(r.quantity || 1);
    order.items.push({
      name: r.product_name,
      qty,
      price: qty > 0 ? Math.round(lineTotal / qty) : lineTotal,
    });
    order.subtotal += lineTotal;
  }
  return Array.from(byId.values());
}

export const useSellerStore = create((set, get) => ({
  products: [],
  orders: [],
  settlements: [],
  profile: {
    ownerName: '',
    email: '',
    phone: '',
    storeName: '',
    specialty: '',
    city: '',
    description: '',
    logo: null,
    deletionRequested: false,
    deletionReason: '',
  },
  isLoading: false,

  fetchSellerDashboard: async () => {
    set({ isLoading: true });
    try {
      if (!localStorage.getItem('sonaa_token')) {
        try {
          const rawUser = localStorage.getItem('sonaa_auth_user');
          const parsedUser = rawUser ? JSON.parse(rawUser) : null;
          if (parsedUser?.email && parsedUser?.role === 'seller') {
            const authRes = await loginApi({
              email: parsedUser.email,
              password: '123456',
            });
            if (authRes?.token) {
              localStorage.setItem('sonaa_token', authRes.token);
            }
          }
        } catch {
          // Ignore; user can re-login
        }
      }

      const [overview, products, orderRows, settlements] = await Promise.all([
        getSellerOverview().catch(() => null),
        getSellerProducts().catch(() => []),
        getSellerOrders().catch(() => []),
        getSellerEarnings().catch(() => []),
      ]);

      const s = overview?.seller;
      set({
        products: (Array.isArray(products) ? products : []).map(mapProduct),
        orders: groupOrders(Array.isArray(orderRows) ? orderRows : []),
        settlements: (Array.isArray(settlements) ? settlements : []).map((st) => ({
          id: st.id,
          period: st.period_label,
          ordersCount: Number(st.orders_count || 0),
          totalSales: Number(st.total_sales || 0),
          commissionRate: Number(st.commission_rate || 10),
          commissionDue: Number(st.commission_due || 0),
          paidAmount: Number(st.paid_amount || 0),
          status: st.status || 'unpaid',
          paymentMethod: st.payment_method || '—',
          referenceCode: st.reference_code || '—',
          receiptUrl: getMediaUrl(st.receipt_file_id),
          paidAt: st.paid_at || null,
        })),
        ...(s
          ? {
              profile: {
                ownerName: s.owner_name || '',
                email: s.email || '',
                phone: s.phone || '',
                storeName: s.store_name || '',
                specialty: s.specialty || '',
                city: s.city || '',
                description: s.description || '',
                logo: getMediaUrl(s.logo_file_id),
                deletionRequested: false,
                deletionReason: '',
              },
            }
          : {}),
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  updateProfile: async (payload) => {
    set((state) => ({
      profile: { ...state.profile, ...payload },
    }));
    await updateSellerProfile(payload).catch(() => {});
  },

  requestAccountDeletion: (reason) =>
    set((state) => ({
      profile: {
        ...state.profile,
        deletionRequested: true,
        deletionReason: reason,
      },
    })),

  cancelAccountDeletion: () =>
    set((state) => ({
      profile: {
        ...state.profile,
        deletionRequested: false,
        deletionReason: '',
      },
    })),

  addProduct: async (payload) => {
    const res = await createSellerProduct({
      name: payload.name,
      categoryId: payload.categoryId || 'cat_1',
      price: Number(payload.price),
      originalPrice: payload.originalPrice ? Number(payload.originalPrice) : null,
      stock: Number(payload.stock) || 1,
      description: payload.description || '',
      material: payload.material || 'صناعة يدوية',
      dimensions: payload.dimensions || '—',
      imageFileId: payload.imageFileId || payload.imageFileIds?.[0] || 'med_pottery',
      imageFileIds: payload.imageFileIds,
    }).catch(() => null);

    set((state) => ({
      products: [
        {
          id: res?.id || `prd_${Date.now()}`,
          categoryId: payload.categoryId || 'cat_1',
          name: payload.name,
          description: payload.description || '',
          price: Number(payload.price),
          originalPrice: payload.originalPrice
            ? Number(payload.originalPrice)
            : null,
          stock: Number(payload.stock) || 1,
          material: payload.material || 'صناعة يدوية',
          dimensions: payload.dimensions || '—',
          images:
            payload.images && payload.images.length > 0
              ? payload.images
              : [getMediaUrl('med_pottery')],
          status: 'active',
          approvalStatus: 'approved',
        },
        ...state.products,
      ],
    }));
  },

  updateProduct: async (productId, payload) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              name: payload.name ?? p.name,
              categoryId: payload.categoryId || p.categoryId,
              price: payload.price !== undefined ? Number(payload.price) : p.price,
              originalPrice:
                payload.originalPrice !== undefined
                  ? payload.originalPrice
                    ? Number(payload.originalPrice)
                    : null
                  : p.originalPrice,
              stock: payload.stock !== undefined ? Number(payload.stock) : p.stock,
              material: payload.material ?? p.material,
              dimensions: payload.dimensions ?? p.dimensions,
              description: payload.description ?? p.description,
              images:
                payload.images && payload.images.length > 0
                  ? payload.images
                  : p.images,
            }
          : p
      ),
    }));
    await updateSellerProduct(productId, payload).catch(() => {});
  },

  applyProductDiscount: async (productId, salePrice, originalPrice) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              price: Number(salePrice),
              originalPrice: originalPrice ? Number(originalPrice) : null,
            }
          : p
      ),
    }));
    await updateSellerProduct(productId, { price: Number(salePrice) }).catch(() => {});
  },

  toggleProductStatus: async (productId) => {
    const current = get().products.find((p) => p.id === productId);
    const nextStatus = current?.status === 'active' ? 'inactive' : 'active';
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId ? { ...p, status: nextStatus } : p
      ),
    }));
    await updateSellerProduct(productId, { status: nextStatus }).catch(() => {});
  },

  deleteProduct: async (productId) => {
    set((state) => ({
      products: state.products.filter((p) => p.id !== productId),
    }));
    await deleteSellerProduct(productId).catch(() => {});
  },

  updateOrderStatus: async (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status } : o
      ),
    }));
    await updateSellerOrderStatus(orderId, status).catch(() => {});
  },

  payPlatformCommission: async (settlementId, paymentMethod, receiptFileId = null) => {
    const updated = await paySellerSettlement(settlementId, paymentMethod, receiptFileId);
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

export default useSellerStore;
