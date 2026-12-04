import { useState } from 'react';
import {
  Wallet,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Award,
  Store,
  Truck,
  Package,
  Search,
  Eye,
  Receipt,
  CreditCard,
} from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

const STATUS_BADGES = {
  paid: { label: 'مدفوع', variant: 'success' },
  partial: { label: 'دفع جزئي', variant: 'warning' },
  unpaid: { label: 'لم يدفع بعد', variant: 'danger' },
};

const PAYMENT_METHODS = ['تحويل بنكي', 'إنستاباي', 'فودافون كاش', 'نقداً بمقر المنصة'];

export function AdminEarnings() {
  const {
    orders,
    sellers,
    topProducts,
    sellerSettlements,
    courierSettlements,
    financialLogs,
    markSellerSettlementPaid,
    markCourierSettlementPaid,
  } = useAdminStore();

  const [activeTab, setActiveTab] = useState('sellers');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [payModal, setPayModal] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);

  const totalGrossSales = orders.reduce((sum, o) => sum + o.total, 0);

  const collectedFromSellers = sellerSettlements.reduce(
    (sum, s) => sum + s.paidAmount,
    0
  );
  const collectedFromCouriers = courierSettlements.reduce(
    (sum, c) => sum + c.paidAmount,
    0
  );
  const totalCollected = collectedFromSellers + collectedFromCouriers;

  const dueFromSellers = sellerSettlements.reduce(
    (sum, s) => sum + Math.max(0, s.commissionDue - s.paidAmount),
    0
  );
  const dueFromCouriers = courierSettlements.reduce(
    (sum, c) => sum + Math.max(0, c.commissionDue - c.paidAmount),
    0
  );
  const totalUnpaid = dueFromSellers + dueFromCouriers;
  const totalExpected = totalCollected + totalUnpaid;

  const topWorkshops = [...sellers]
    .filter((s) => s.status === 'approved')
    .sort((a, b) => b.totalSales - a.totalSales);

  const filterBySearchAndStatus = (items, nameKey, refKey = 'referenceCode') =>
    items.filter((item) => {
      const matchesStatus =
        statusFilter === 'all'
          ? true
          : statusFilter === 'unpaid'
          ? item.status === 'unpaid' || item.status === 'partial'
          : item.status === statusFilter;
      const q = search.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item[nameKey]?.toLowerCase().includes(q) ||
        item[refKey]?.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });

  const filteredSellers = filterBySearchAndStatus(sellerSettlements, 'storeName');
  const filteredCouriers = filterBySearchAndStatus(courierSettlements, 'courierName');
  const filteredLogs = filterBySearchAndStatus(financialLogs, 'partyName', 'reference');

  const handleConfirmPayment = () => {
    if (!payModal) return;
    if (payModal.type === 'seller') {
      markSellerSettlementPaid(payModal.item.id, paymentMethod);
    } else {
      markCourierSettlementPaid(payModal.item.id, paymentMethod);
    }
    setPayModal(null);
  };

  const kpis = [
    {
      id: 'gross',
      icon: TrendingUp,
      label: 'إجمالي مبيعات المنصة',
      value: formatPrice(totalGrossSales),
      tone: 'bg-brand-accentSoft text-brand-primary',
    },
    {
      id: 'collected',
      icon: CheckCircle2,
      label: 'نسب المنصة المحصّلة',
      value: formatPrice(totalCollected),
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      id: 'unpaid',
      icon: AlertCircle,
      label: 'مستحقات غير مدفوعة',
      value: formatPrice(totalUnpaid),
      tone: 'bg-rose-50 text-brand-danger',
    },
    {
      id: 'expected',
      icon: Wallet,
      label: 'إجمالي أرباح العمولات',
      value: formatPrice(totalExpected),
      tone: 'bg-amber-50 text-amber-700',
    },
  ];

  return (
    <div className="space-y-8">
      <SectionHeading
        title="الأرباح والسجلات المالية"
        subtitle="متابعة دقيقة للأكثر مبيعاً في المنتجات والورش، وسجلات تحصيل نسبة المنصة من الحرفيين والمندوبين."
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.id} className="p-5 flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${kpi.tone}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-brand-muted mb-0.5 truncate">
                  {kpi.label}
                </p>
                <p className="text-xl font-extrabold text-brand-dark">
                  {kpi.value}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Top Selling Products & Top Workshops */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-brand-dark flex items-center gap-2">
              <Package className="w-4 h-4 text-brand-primary" />
              <span>الأكثر مبيعاً في المنتجات</span>
            </h2>
            <Badge variant="neutral">أعلى {formatNumber(topProducts.length)} منتجات</Badge>
          </div>

          <div className="divide-y divide-brand-border">
            {topProducts.map((product, index) => (
              <div
                key={product.id}
                className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-brand-cream text-brand-primary text-xs font-extrabold flex items-center justify-center shrink-0">
                    {formatNumber(index + 1)}
                  </span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-11 h-11 rounded-lg object-cover border border-brand-border bg-brand-cream shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-extrabold text-brand-dark truncate">
                      {product.name}
                    </p>
                    <p className="text-xs text-brand-muted truncate">
                      {product.sellerName} • {formatNumber(product.unitsSold)} قطعة مباعة
                    </p>
                  </div>
                </div>
                <div className="text-left shrink-0">
                  <p className="text-sm font-extrabold text-brand-primary">
                    {formatPrice(product.revenue)}
                  </p>
                  <p className="text-[11px] font-bold text-brand-muted">
                    نسبة المنصة: {formatPrice(product.platformFee)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-brand-dark flex items-center gap-2">
              <Award className="w-4 h-4 text-brand-primary" />
              <span>الأكثر مبيعاً في الورش والحرفيين</span>
            </h2>
            <Badge variant="neutral">أعلى {formatNumber(topWorkshops.length)} ورش</Badge>
          </div>

          <div className="divide-y divide-brand-border">
            {topWorkshops.map((shop, index) => {
              const estCommission = Math.round(shop.totalSales * 0.1);
              return (
                <div
                  key={shop.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-brand-cream text-brand-primary text-xs font-extrabold flex items-center justify-center shrink-0">
                      {formatNumber(index + 1)}
                    </span>
                    <img
                      src={shop.logo}
                      alt={shop.storeName}
                      className="w-11 h-11 rounded-lg object-cover border border-brand-border bg-brand-cream shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-brand-dark truncate">
                        {shop.storeName}
                      </p>
                      <p className="text-xs text-brand-muted truncate">
                        {shop.ownerName} • {shop.city} • {formatNumber(shop.productsCount)} منتج
                      </p>
                    </div>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-sm font-extrabold text-brand-primary">
                      {formatPrice(shop.totalSales)}
                    </p>
                    <p className="text-[11px] font-bold text-brand-muted">
                      عمولة ١٠٪: {formatPrice(estCommission)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Platform Commission Records & Full Logs */}
      <Card className="p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-brand-dark">
              سجلات تحصيل نسبة المنصة
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              متابعة من دفع نسبة المنصة ومن لم يدفع بعد من الورش والمندوبين مع سجل العمليات الكامل.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'sellers', label: 'الورش والحرفيون', icon: Store },
              { id: 'couriers', label: 'المندوبون', icon: Truck },
              { id: 'logs', label: 'سجل العمليات الكامل', icon: Receipt },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-brand-dark text-brand-textLight'
                      : 'bg-brand-cream text-brand-dark hover:bg-brand-accentSoft'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-brand-muted absolute right-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث بالاسم أو رقم المرجع..."
              className="w-full h-10 pr-9 pl-3 rounded-lg border border-brand-border bg-brand-cream/40 text-sm text-brand-dark focus:outline-none focus:border-brand-primary"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: 'الكل' },
              { id: 'paid', label: 'مدفوع' },
              { id: 'unpaid', label: 'غير مدفوع / متبقي' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1.5 rounded-pill text-xs font-bold border transition-colors cursor-pointer ${
                  statusFilter === f.id
                    ? 'bg-brand-primary text-brand-textLight border-brand-primary'
                    : 'bg-brand-surface text-brand-dark border-brand-border hover:border-brand-primary'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sellers Settlements Tab */}
        {activeTab === 'sellers' && (
          <div className="space-y-3">
            {filteredSellers.length === 0 ? (
              <p className="text-sm text-brand-muted text-center py-8">
                لا توجد سجلات مطابقة للبحث.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-3">
                  {filteredSellers.map((item) => {
                    const st = STATUS_BADGES[item.status];
                    const remaining = Math.max(0, item.commissionDue - item.paidAmount);
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-brand-border p-4 space-y-3 bg-brand-surface"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={item.logo}
                              alt={item.storeName}
                              className="w-10 h-10 rounded-lg object-cover border border-brand-border"
                            />
                            <div>
                              <p className="text-sm font-extrabold text-brand-dark">
                                {item.storeName}
                              </p>
                              <p className="text-xs text-brand-muted">
                                {item.ownerName} • {item.period}
                              </p>
                            </div>
                          </div>
                          <Badge variant={st.variant} dot>
                            {st.label}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-brand-cream/50 p-3 rounded-lg">
                          <div>
                            <span className="text-brand-muted block">إجمالي المبيعات</span>
                            <span className="font-extrabold text-brand-dark">
                              {formatPrice(item.totalSales)}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-muted block">
                              نسبة المنصة ({formatNumber(item.commissionRate)}٪)
                            </span>
                            <span className="font-extrabold text-brand-primary">
                              {formatPrice(item.commissionDue)}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-muted block">المدفوع</span>
                            <span className="font-extrabold text-emerald-700">
                              {formatPrice(item.paidAmount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-muted block">المتبقي</span>
                            <span className="font-extrabold text-brand-danger">
                              {formatPrice(remaining)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setSelectedRecord({ type: 'seller', item })
                            }
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>السجل</span>
                          </Button>
                          {item.status !== 'paid' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setPayModal({ type: 'seller', item })}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تأكيد التحصيل</span>
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-brand-cream/70 text-xs font-extrabold text-brand-muted">
                      <tr>
                        <th className="p-3 rounded-r-lg">الورشة / الحرفي</th>
                        <th className="p-3">الفترة</th>
                        <th className="p-3">إجمالي المبيعات</th>
                        <th className="p-3">نسبة المنصة</th>
                        <th className="p-3">المدفوع</th>
                        <th className="p-3">المتبقي</th>
                        <th className="p-3">طريقة وتاريخ السداد</th>
                        <th className="p-3">الحالة</th>
                        <th className="p-3 rounded-l-lg text-left">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                      {filteredSellers.map((item) => {
                        const st = STATUS_BADGES[item.status];
                        const remaining = Math.max(0, item.commissionDue - item.paidAmount);
                        return (
                          <tr key={item.id} className="hover:bg-brand-cream/30">
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                <img
                                  src={item.logo}
                                  alt={item.storeName}
                                  className="w-9 h-9 rounded-lg object-cover border border-brand-border"
                                />
                                <div>
                                  <p className="font-extrabold text-brand-dark">
                                    {item.storeName}
                                  </p>
                                  <p className="text-xs text-brand-muted">
                                    {item.ownerName}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 text-xs font-bold text-brand-muted">
                              {item.period}
                            </td>
                            <td className="p-3 font-extrabold text-brand-dark">
                              {formatPrice(item.totalSales)}
                            </td>
                            <td className="p-3 font-extrabold text-brand-primary">
                              {formatPrice(item.commissionDue)} ({formatNumber(item.commissionRate)}٪)
                            </td>
                            <td className="p-3 font-bold text-emerald-700">
                              {formatPrice(item.paidAmount)}
                            </td>
                            <td className="p-3 font-bold text-brand-danger">
                              {formatPrice(remaining)}
                            </td>
                            <td className="p-3 text-xs text-brand-muted">
                              <div>{item.paymentMethod}</div>
                              <div>{item.paidAt || 'لم يُسدّد بعد'}</div>
                            </td>
                            <td className="p-3">
                              <Badge variant={st.variant} dot>
                                {st.label}
                              </Badge>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setSelectedRecord({ type: 'seller', item })
                                  }
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>السجل</span>
                                </Button>
                                {item.status !== 'paid' && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() =>
                                      setPayModal({ type: 'seller', item })
                                    }
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>تحصيل</span>
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Couriers Settlements Tab */}
        {activeTab === 'couriers' && (
          <div className="space-y-3">
            {filteredCouriers.length === 0 ? (
              <p className="text-sm text-brand-muted text-center py-8">
                لا توجد سجلات مطابقة للبحث.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-3">
                  {filteredCouriers.map((item) => {
                    const st = STATUS_BADGES[item.status];
                    const remaining = Math.max(0, item.commissionDue - item.paidAmount);
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-brand-border p-4 space-y-3 bg-brand-surface"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            {item.avatar ? (
                              <img
                                src={item.avatar}
                                alt={item.courierName}
                                className="w-10 h-10 rounded-full object-cover border border-brand-border shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
                                <Truck className="w-4 h-4" />
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-extrabold text-brand-dark">
                                {item.courierName}
                              </p>
                              <p className="text-xs text-brand-muted">
                                {item.city} • {formatNumber(item.deliveriesCount)} توصيلة
                              </p>
                            </div>
                          </div>
                          <Badge variant={st.variant} dot>
                            {st.label}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs bg-brand-cream/50 p-3 rounded-lg">
                          <div>
                            <span className="text-brand-muted block">إجمالي رسوم التوصيل</span>
                            <span className="font-extrabold text-brand-dark">
                              {formatPrice(item.totalDeliveryFees)}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-muted block">
                              نسبة المنصة ({formatNumber(item.platformRate)}٪)
                            </span>
                            <span className="font-extrabold text-brand-primary">
                              {formatPrice(item.commissionDue)}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-muted block">المدفوع</span>
                            <span className="font-extrabold text-emerald-700">
                              {formatPrice(item.paidAmount)}
                            </span>
                          </div>
                          <div>
                            <span className="text-brand-muted block">المتبقي</span>
                            <span className="font-extrabold text-brand-danger">
                              {formatPrice(remaining)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setSelectedRecord({ type: 'courier', item })
                            }
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>السجل</span>
                          </Button>
                          {item.status !== 'paid' && (
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => setPayModal({ type: 'courier', item })}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>تأكيد التحصيل</span>
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-brand-cream/70 text-xs font-extrabold text-brand-muted">
                      <tr>
                        <th className="p-3 rounded-r-lg">المندوب</th>
                        <th className="p-3">التوصيلات</th>
                        <th className="p-3">إجمالي رسوم التوصيل</th>
                        <th className="p-3">نسبة المنصة</th>
                        <th className="p-3">المدفوع</th>
                        <th className="p-3">المتبقي</th>
                        <th className="p-3">طريقة وتاريخ السداد</th>
                        <th className="p-3">الحالة</th>
                        <th className="p-3 rounded-l-lg text-left">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                      {filteredCouriers.map((item) => {
                        const st = STATUS_BADGES[item.status];
                        const remaining = Math.max(0, item.commissionDue - item.paidAmount);
                        return (
                          <tr key={item.id} className="hover:bg-brand-cream/30">
                            <td className="p-3">
                              <div className="flex items-center gap-2.5">
                                {item.avatar ? (
                                  <img
                                    src={item.avatar}
                                    alt={item.courierName}
                                    className="w-9 h-9 rounded-full object-cover border border-brand-border shrink-0"
                                  />
                                ) : (
                                  <div className="w-9 h-9 rounded-full bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
                                    <Truck className="w-4 h-4" />
                                  </div>
                                )}
                                <div>
                                  <p className="font-extrabold text-brand-dark">
                                    {item.courierName}
                                  </p>
                                  <p className="text-xs text-brand-muted">{item.city}</p>
                                </div>
                              </div>
                            </td>
                            <td className="p-3 font-bold text-brand-dark">
                              {formatNumber(item.deliveriesCount)}
                            </td>
                            <td className="p-3 font-extrabold text-brand-dark">
                              {formatPrice(item.totalDeliveryFees)}
                            </td>
                            <td className="p-3 font-extrabold text-brand-primary">
                              {formatPrice(item.commissionDue)} ({formatNumber(item.platformRate)}٪)
                            </td>
                            <td className="p-3 font-bold text-emerald-700">
                              {formatPrice(item.paidAmount)}
                            </td>
                            <td className="p-3 font-bold text-brand-danger">
                              {formatPrice(remaining)}
                            </td>
                            <td className="p-3 text-xs text-brand-muted">
                              <div>{item.paymentMethod}</div>
                              <div>{item.paidAt || 'لم يُسدّد بعد'}</div>
                            </td>
                            <td className="p-3">
                              <Badge variant={st.variant} dot>
                                {st.label}
                              </Badge>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setSelectedRecord({ type: 'courier', item })
                                  }
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>السجل</span>
                                </Button>
                                {item.status !== 'paid' && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() =>
                                      setPayModal({ type: 'courier', item })
                                    }
                                  >
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>تحصيل</span>
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}

        {/* Full Financial Logs Tab */}
        {activeTab === 'logs' && (
          <div className="space-y-3">
            {filteredLogs.length === 0 ? (
              <p className="text-sm text-brand-muted text-center py-8">
                لا توجد قيود مالية مطابقة للبحث.
              </p>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:hidden gap-3">
                  {filteredLogs.map((log) => {
                    const st = STATUS_BADGES[log.status];
                    return (
                      <div
                        key={log.id}
                        className="rounded-xl border border-brand-border p-4 space-y-2 bg-brand-surface"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span dir="ltr" className="text-xs font-extrabold text-brand-primary">
                            {log.reference}
                          </span>
                          <Badge variant={st.variant} dot>
                            {st.label}
                          </Badge>
                        </div>
                        <p className="text-sm font-extrabold text-brand-dark">
                          {log.partyName}{' '}
                          <span className="text-xs font-bold text-brand-muted">
                            ({log.partyType})
                          </span>
                        </p>
                        <p className="text-xs text-brand-muted">{log.description}</p>
                        <div className="flex items-center justify-between pt-2 border-t border-brand-border text-xs">
                          <span className="text-brand-muted">{log.date}</span>
                          <span className="font-extrabold text-brand-primary">
                            {formatPrice(log.platformShare)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="hidden lg:block overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead className="bg-brand-cream/70 text-xs font-extrabold text-brand-muted">
                      <tr>
                        <th className="p-3 rounded-r-lg">رقم المرجع</th>
                        <th className="p-3">التاريخ</th>
                        <th className="p-3">الطرف</th>
                        <th className="p-3">البيان</th>
                        <th className="p-3">الإجمالي</th>
                        <th className="p-3">حصة المنصة</th>
                        <th className="p-3">الوسيلة</th>
                        <th className="p-3 rounded-l-lg">الحالة</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                      {filteredLogs.map((log) => {
                        const st = STATUS_BADGES[log.status];
                        return (
                          <tr key={log.id} className="hover:bg-brand-cream/30">
                            <td className="p-3 font-extrabold text-brand-primary" dir="ltr">
                              {log.reference}
                            </td>
                            <td className="p-3 text-xs text-brand-muted">{log.date}</td>
                            <td className="p-3">
                              <span className="font-extrabold text-brand-dark">
                                {log.partyName}
                              </span>{' '}
                              <span className="text-xs text-brand-muted">
                                ({log.partyType})
                              </span>
                            </td>
                            <td className="p-3 text-xs text-brand-dark">{log.description}</td>
                            <td className="p-3 font-bold text-brand-dark">
                              {formatPrice(log.grossAmount)}
                            </td>
                            <td className="p-3 font-extrabold text-brand-primary">
                              {formatPrice(log.platformShare)}
                            </td>
                            <td className="p-3 text-xs text-brand-muted">
                              {log.paymentMethod}
                            </td>
                            <td className="p-3">
                              <Badge variant={st.variant} dot>
                                {st.label}
                              </Badge>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        )}
      </Card>

      {/* Settlement Details Modal */}
      <Modal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        title="تفاصيل السجل المالي"
        size="lg"
      >
        {selectedRecord && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-brand-border">
              <div>
                <h3 className="text-base font-extrabold text-brand-dark">
                  {selectedRecord.type === 'seller'
                    ? selectedRecord.item.storeName
                    : selectedRecord.item.courierName}
                </h3>
                <p className="text-xs text-brand-muted">
                  {selectedRecord.type === 'seller'
                    ? `${selectedRecord.item.ownerName} • ${selectedRecord.item.period}`
                    : `${selectedRecord.item.city} • ${selectedRecord.item.period}`}
                </p>
              </div>
              <Badge
                variant={STATUS_BADGES[selectedRecord.item.status].variant}
                dot
              >
                {STATUS_BADGES[selectedRecord.item.status].label}
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-brand-cream/50 p-4 rounded-xl text-xs">
              <div>
                <span className="text-brand-muted block">رقم المرجع</span>
                <span dir="ltr" className="font-extrabold text-brand-dark">
                  {selectedRecord.item.referenceCode}
                </span>
              </div>
              <div>
                <span className="text-brand-muted block">
                  {selectedRecord.type === 'seller'
                    ? 'إجمالي المبيعات'
                    : 'إجمالي رسوم التوصيل'}
                </span>
                <span className="font-extrabold text-brand-dark">
                  {formatPrice(
                    selectedRecord.type === 'seller'
                      ? selectedRecord.item.totalSales
                      : selectedRecord.item.totalDeliveryFees
                  )}
                </span>
              </div>
              <div>
                <span className="text-brand-muted block">نسبة المنصة المستحقة</span>
                <span className="font-extrabold text-brand-primary">
                  {formatPrice(selectedRecord.item.commissionDue)}
                </span>
              </div>
              <div>
                <span className="text-brand-muted block">المبلغ المدفوع</span>
                <span className="font-extrabold text-emerald-700">
                  {formatPrice(selectedRecord.item.paidAmount)}
                </span>
              </div>
              <div>
                <span className="text-brand-muted block">المبلغ المتبقي</span>
                <span className="font-extrabold text-brand-danger">
                  {formatPrice(
                    Math.max(
                      0,
                      selectedRecord.item.commissionDue - selectedRecord.item.paidAmount
                    )
                  )}
                </span>
              </div>
              <div>
                <span className="text-brand-muted block">وسيلة وتاريخ السداد</span>
                <span className="font-extrabold text-brand-dark">
                  {selectedRecord.item.paymentMethod} —{' '}
                  {selectedRecord.item.paidAt || 'لم يُسدّد'}
                </span>
              </div>
            </div>

            {selectedRecord.item.receiptUrl && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-brand-muted block">
                  سكرين شوت / إيصال التحويل المرفق
                </span>
                <a
                  href={selectedRecord.item.receiptUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl overflow-hidden border border-brand-border bg-brand-cream/40"
                >
                  <img
                    src={selectedRecord.item.receiptUrl}
                    alt="إيصال التحويل"
                    className="w-full max-h-64 object-contain"
                  />
                </a>
              </div>
            )}

            {selectedRecord.item.status !== 'paid' && (
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => {
                    const target = selectedRecord;
                    setSelectedRecord(null);
                    setPayModal(target);
                  }}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>تسجيل تحصيل المستحق الآن</span>
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Confirm Payment Modal */}
      <Modal
        isOpen={Boolean(payModal)}
        onClose={() => setPayModal(null)}
        title="تأكيد تحصيل نسبة المنصة"
      >
        {payModal && (
          <div className="space-y-4">
            <p className="text-sm text-brand-dark">
              تأكيد استلام مبلغ{' '}
              <span className="font-extrabold text-brand-primary">
                {formatPrice(
                  Math.max(
                    0,
                    payModal.item.commissionDue - payModal.item.paidAmount
                  )
                )}
              </span>{' '}
              من{' '}
              <span className="font-extrabold">
                {payModal.type === 'seller'
                  ? payModal.item.storeName
                  : payModal.item.courierName}
              </span>
              .
            </p>

            <div>
              <label className="block text-xs font-bold text-brand-dark mb-1.5">
                وسيلة الدفع المستلمة
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-brand-border bg-brand-surface text-sm font-bold text-brand-dark focus:outline-none focus:border-brand-primary"
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="md" onClick={() => setPayModal(null)}>
                إلغاء
              </Button>
              <Button variant="primary" size="md" onClick={handleConfirmPayment}>
                تأكيد وتسجيل بالسجل
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminEarnings;
