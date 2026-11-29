import { useState } from 'react';
import { TrendingUp, Percent, Wallet, CheckCircle2, Award, CreditCard, Upload, Image as ImageIcon } from 'lucide-react';
import { useSellerStore } from '../../store/sellerStore.js';
import { useToastStore } from '../../store/toastStore.js';
import { uploadImage } from '../../services/mediaService.js';
import { ar } from '../../content/ar.js';
import { site } from '../../config/site.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

const SETTLEMENT_STATUS = {
  paid: { label: 'مدفوع للمنصة', variant: 'success' },
  partial: { label: 'سداد جزئي', variant: 'warning' },
  unpaid: { label: 'مستحق السداد', variant: 'danger' },
};

const PAYMENT_METHODS = ['إنستاباي', 'تحويل بنكي', 'فودافون كاش'];

export function SellerEarnings() {
  const { orders, settlements, payPlatformCommission } = useSellerStore();
  const showToast = useToastStore((s) => s.showToast);
  const [payModal, setPayModal] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const copy = ar.sellerPortal.earnings;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptFile(file);
    setReceiptPreview(URL.createObjectURL(file));
  };

  const closePayModal = () => {
    setPayModal(null);
    setReceiptFile(null);
    setReceiptPreview('');
  };

  const handleConfirmPay = async () => {
    if (!payModal) return;
    setSubmitting(true);
    try {
      let receiptFileId = null;
      if (receiptFile) {
        const uploaded = await uploadImage(receiptFile).catch(() => null);
        receiptFileId = uploaded?.id || null;
      }
      await payPlatformCommission(payModal.id, paymentMethod, receiptFileId);
      showToast({ title: 'تم سداد نسبة المنصة وإرفاق الإيصال بنجاح' });
      closePayModal();
    } finally {
      setSubmitting(false);
    }
  };

  const gross = orders.reduce((sum, o) => sum + o.subtotal, 0);
  const commission = Math.round((gross * site.commissionRate) / 100);
  const net = gross - commission;

  const deliveredGross = orders
    .filter((o) => o.status === 'delivered')
    .reduce((sum, o) => sum + o.subtotal, 0);
  const settledNet = Math.round(
    deliveredGross * (1 - site.commissionRate / 100)
  );

  const productStatsMap = orders.reduce((acc, order) => {
    order.items.forEach((item) => {
      if (!acc[item.name]) {
        acc[item.name] = { name: item.name, qty: 0, revenue: 0 };
      }
      acc[item.name].qty += item.qty;
      acc[item.name].revenue += item.qty * item.price;
    });
    return acc;
  }, {});

  const topProducts = Object.values(productStatsMap).sort(
    (a, b) => b.revenue - a.revenue
  );
  const maxRevenue = topProducts[0]?.revenue || 1;

  return (
    <div className="space-y-8">
      <SectionHeading title={copy.title} subtitle={copy.subtitle} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-muted">
              {copy.grossSales}
            </span>
            <TrendingUp className="w-4 h-4 text-brand-primary" />
          </div>
          <p className="text-2xl font-extrabold text-brand-dark">
            {formatPrice(gross)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-muted">
              {copy.platformCommission} ({formatNumber(site.commissionRate)}٪)
            </span>
            <Percent className="w-4 h-4 text-brand-warning" />
          </div>
          <p className="text-2xl font-extrabold text-brand-primary">
            - {formatPrice(commission)}
          </p>
        </Card>

        <Card className="p-5 bg-brand-successBg border-brand-success/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-success">
              {copy.netEarnings}
            </span>
            <Wallet className="w-4 h-4 text-brand-success" />
          </div>
          <p className="text-2xl font-extrabold text-brand-success">
            {formatPrice(net)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-muted">
              {copy.availablePayout}
            </span>
            <CheckCircle2 className="w-4 h-4 text-brand-success" />
          </div>
          <p className="text-2xl font-extrabold text-brand-dark">
            {formatPrice(settledNet)}
          </p>
        </Card>
      </div>

      {/* Best-selling products */}
      <Card className="p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-5">
          <Award className="w-5 h-5 text-brand-primary" />
          <h2 className="text-base font-extrabold text-brand-dark">
            {copy.topProductsTitle}
          </h2>
        </div>

        <div className="space-y-4">
          {topProducts.map((item, idx) => {
            const pct = Math.round((item.revenue / maxRevenue) * 100);
            return (
              <div key={item.name}>
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-pill bg-brand-accentSoft text-brand-primary text-xs font-extrabold flex items-center justify-center shrink-0">
                      {formatNumber(idx + 1)}
                    </span>
                    <span className="font-bold text-brand-dark">{item.name}</span>
                  </div>
                  <div className="text-xs font-bold text-brand-muted">
                    {formatNumber(item.qty)} {copy.soldUnit} ·{' '}
                    <span className="text-brand-dark font-extrabold">
                      {formatPrice(item.revenue)}
                    </span>
                  </div>
                </div>

                <div className="h-2 w-full rounded-pill bg-brand-cream overflow-hidden">
                  <div
                    className="h-full rounded-pill bg-brand-primary transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Platform Commission Settlements */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-brand-dark">
              سداد وتحصيل نسبة المنصة
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              متابعة مستحقات منصة صُنعة وسدادها إلكترونياً لتحديث سجل الإدارة فوراً.
            </p>
          </div>
          <Badge variant="neutral">{formatNumber(settlements.length)} سجل</Badge>
        </div>

        {settlements.length === 0 ? (
          <p className="text-xs text-brand-muted py-4 text-center">
            لا توجد تسويات عمولة مسجلة حتى الآن.
          </p>
        ) : (
          <div className="divide-y divide-brand-border">
            {settlements.map((st) => {
              const meta = SETTLEMENT_STATUS[st.status] || SETTLEMENT_STATUS.unpaid;
              const remaining = Math.max(0, st.commissionDue - st.paidAmount);
              return (
                <div
                  key={st.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-brand-dark">
                        فترة {st.period}
                      </span>
                      <Badge variant={meta.variant} dot>
                        {meta.label}
                      </Badge>
                      <span dir="ltr" className="text-xs font-bold text-brand-primary">
                        {st.referenceCode}
                      </span>
                    </div>
                    <p className="text-xs text-brand-muted">
                      إجمالي المبيعات: {formatPrice(st.totalSales)} · نسبة المنصة ({formatNumber(st.commissionRate)}٪):{' '}
                      <strong className="text-brand-dark">{formatPrice(st.commissionDue)}</strong> · المدفوع:{' '}
                      <strong className="text-brand-success">{formatPrice(st.paidAmount)}</strong>
                      {remaining > 0 && (
                        <>
                          {' '}· المتبقي: <strong className="text-brand-danger">{formatPrice(remaining)}</strong>
                        </>
                      )}
                    </p>
                  </div>

                  {st.status !== 'paid' ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setPayModal(st)}
                      className="text-xs shrink-0"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>سداد نسبة المنصة</span>
                    </Button>
                  ) : (
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-brand-success">
                        تم السداد ({st.paymentMethod})
                      </span>
                      {st.receiptUrl && (
                        <a
                          href={st.receiptUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-brand-cream border border-brand-border text-[11px] font-bold text-brand-primary hover:border-brand-primary"
                        >
                          <ImageIcon className="w-3 h-3" />
                          <span>الإيصال</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Per-order commission breakdown: Mobile cards + Desktop table */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-brand-border flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-brand-dark">
            {copy.breakdownTitle}
          </h2>
          <span className="text-xs text-brand-muted">{copy.payoutNote}</span>
        </div>

        {/* Mobile list (< md) */}
        <div className="divide-y divide-brand-border md:hidden">
          {orders.map((order) => {
            const fee = Math.round((order.subtotal * site.commissionRate) / 100);
            const orderNet = order.subtotal - fee;
            const isSettled = order.status === 'delivered';

            return (
              <div key={order.id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span dir="ltr" className="text-sm font-extrabold text-brand-dark block">
                      {order.orderNumber}
                    </span>
                    <span className="text-xs text-brand-muted">
                      {order.createdAt}
                    </span>
                  </div>
                  <Badge variant={isSettled ? 'success' : 'warning'} dot>
                    {isSettled ? copy.settled : copy.pendingSettlement}
                  </Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 text-xs">
                  <div>
                    <span className="text-brand-muted block">{copy.table.gross}</span>
                    <strong className="text-brand-dark">
                      {formatPrice(order.subtotal)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-brand-muted block">
                      {copy.table.commission}
                    </span>
                    <strong className="text-brand-primary">
                      - {formatPrice(fee)}
                    </strong>
                  </div>
                  <div>
                    <span className="text-brand-muted block">{copy.table.net}</span>
                    <strong className="text-brand-success">
                      {formatPrice(orderNet)}
                    </strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Desktop table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-cream/60 text-xs font-extrabold text-brand-muted">
                <th className="p-4 text-right">{copy.table.order}</th>
                <th className="p-4 text-right">{copy.table.date}</th>
                <th className="p-4 text-right">{copy.table.gross}</th>
                <th className="p-4 text-right">
                  {copy.table.commission} ({formatNumber(site.commissionRate)}٪)
                </th>
                <th className="p-4 text-right">{copy.table.net}</th>
                <th className="p-4 text-right">{copy.table.payoutStatus}</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const fee = Math.round(
                  (order.subtotal * site.commissionRate) / 100
                );
                const orderNet = order.subtotal - fee;
                const isSettled = order.status === 'delivered';

                return (
                  <tr
                    key={order.id}
                    className="border-b border-brand-border last:border-b-0"
                  >
                    <td
                      dir="ltr"
                      className="p-4 font-extrabold text-brand-dark text-right"
                    >
                      {order.orderNumber}
                    </td>
                    <td className="p-4 text-xs text-brand-muted">
                      {order.createdAt}
                    </td>
                    <td className="p-4 font-bold text-brand-dark">
                      {formatPrice(order.subtotal)}
                    </td>
                    <td className="p-4 font-bold text-brand-primary">
                      - {formatPrice(fee)}
                    </td>
                    <td className="p-4 font-extrabold text-brand-success">
                      {formatPrice(orderNet)}
                    </td>
                    <td className="p-4">
                      <Badge variant={isSettled ? 'success' : 'warning'} dot>
                        {isSettled ? copy.settled : copy.pendingSettlement}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={Boolean(payModal)}
        onClose={closePayModal}
        title="سداد نسبة المنصة"
      >
        {payModal && (
          <div className="space-y-4">
            <p className="text-sm text-brand-dark">
              سداد المبلغ المستحق للمنصة عن فترة{' '}
              <strong>{payModal.period}</strong> بقيمة{' '}
              <strong className="text-brand-primary">
                {formatPrice(Math.max(0, payModal.commissionDue - payModal.paidAmount))}
              </strong>
              .
            </p>
            <div>
              <label className="block text-xs font-bold text-brand-dark mb-1.5">
                وسيلة التحويل
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full h-11 px-3 rounded-lg border border-brand-border bg-brand-surface text-sm font-bold text-brand-dark focus:outline-none focus:border-brand-primary"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-brand-dark mb-1.5">
                إرفاق سكرين شوت التحويل
              </label>
              <label className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-border hover:border-brand-primary bg-brand-cream/40 p-4 cursor-pointer transition-colors">
                <Upload className="w-5 h-5 text-brand-primary" />
                <span className="text-xs font-bold text-brand-dark">
                  {receiptFile ? receiptFile.name : 'اضغط لاختيار صورة إيصال أو سكرين شوت التحويل'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              {receiptPreview && (
                <img
                  src={receiptPreview}
                  alt="معاينة إيصال التحويل"
                  className="mt-3 w-full max-h-44 object-contain rounded-lg border border-brand-border bg-brand-cream"
                />
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="md" onClick={closePayModal}>
                إلغاء
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={handleConfirmPay}
                disabled={submitting}
              >
                تأكيد السداد
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default SellerEarnings;
