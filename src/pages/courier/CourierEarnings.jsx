import { useState } from 'react';
import { Wallet, Banknote, CheckCircle2, Truck, CreditCard, Upload, Image as ImageIcon, Percent } from 'lucide-react';
import { useCourierStore } from '../../store/courierStore.js';
import { useToastStore } from '../../store/toastStore.js';
import { uploadImage } from '../../services/mediaService.js';
import { ar } from '../../content/ar.js';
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

export function CourierEarnings() {
  const { shipments, settlements, payPlatformCommission } = useCourierStore();
  const showToast = useToastStore((s) => s.showToast);
  const [payModal, setPayModal] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_METHODS[0]);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreview, setReceiptPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const copy = ar.courierPortal.earnings;
  const statusCopy = ar.courierPortal.shipments.statuses;

  const myShipments = shipments.filter((s) => s.assignedToMe);
  const delivered = myShipments.filter((s) => s.status === 'delivered');
  const active = myShipments.filter((s) => s.status !== 'delivered');

  const totalEarned = delivered.reduce((sum, s) => sum + s.deliveryFee, 0);
  const platformFee5Pct = Math.round(totalEarned * 0.05);
  const codCollected = delivered
    .filter((s) => s.paymentType === 'cod')
    .reduce((sum, s) => sum + s.codAmount, 0);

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
      showToast({ title: 'تم سداد نسبة المنصة (٥٪) وإرسالها للسيرفر والأدمن بنجاح' });
      closePayModal();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <SectionHeading title={copy.title} subtitle={copy.subtitle} />

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="p-5 bg-brand-successBg border-brand-success/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-success">
              {copy.totalEarned}
            </span>
            <Wallet className="w-4 h-4 text-brand-success" />
          </div>
          <p className="text-2xl font-extrabold text-brand-success">
            {formatPrice(totalEarned)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-muted">
              {copy.codCollected}
            </span>
            <Banknote className="w-4 h-4 text-brand-primary" />
          </div>
          <p className="text-2xl font-extrabold text-brand-dark">
            {formatPrice(codCollected)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-muted">
              {copy.completedTrips}
            </span>
            <CheckCircle2 className="w-4 h-4 text-brand-success" />
          </div>
          <p className="text-2xl font-extrabold text-brand-dark">
            {formatNumber(delivered.length)}
          </p>
        </Card>

        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-brand-muted">
              نسبة المنصة (٥٪)
            </span>
            <Percent className="w-4 h-4 text-brand-warning" />
          </div>
          <p className="text-2xl font-extrabold text-brand-primary">
            - {formatPrice(platformFee5Pct)}
          </p>
        </Card>
      </div>

      {/* Platform 5% Commission Settlements */}
      <Card className="p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-brand-dark">
              سداد وتحصيل نسبة المنصة (٥٪)
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              نسبة منصة صُنعة ٥٪ من إجمالي رسوم التوصيل — يمكنك السداد وإرفاق سكرين شوت التحويل ليصل للأدمن فوراً.
            </p>
          </div>
          <Badge variant="neutral">{formatNumber(settlements.length)} سجل</Badge>
        </div>

        {settlements.length === 0 ? (
          <p className="text-xs text-brand-muted py-4 text-center">
            لا توجد تسويات مستحقة مسجلة حتى الآن.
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
                      {formatNumber(st.deliveriesCount)} توصيلة · إجمالي التوصيل: {formatPrice(st.totalDeliveryFees)} · نسبة المنصة ({formatNumber(st.platformRate)}٪):{' '}
                      <strong className="text-brand-dark">{formatPrice(st.commissionDue)}</strong>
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
                      <span>سداد نسبة المنصة (٥٪)</span>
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

      {/* Per-shipment earnings breakdown */}
      <Card className="overflow-hidden">
        <div className="p-5 border-b border-brand-border">
          <h2 className="text-base font-extrabold text-brand-dark">
            {copy.tableTitle}
          </h2>
        </div>

        {/* Mobile list (< md) */}
        <div className="divide-y divide-brand-border md:hidden">
          {myShipments.map((s) => (
            <div key={s.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span dir="ltr" className="text-sm font-extrabold text-brand-dark">
                  {s.orderNumber}
                </span>
                <Badge
                  variant={s.status === 'delivered' ? 'success' : 'accent'}
                  dot
                >
                  {statusCopy[s.status]}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-xs text-brand-muted">
                <span>{s.customerName}</span>
                <strong className="text-sm text-brand-success">
                  {formatPrice(s.deliveryFee)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop table (md+) */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-cream/60 text-xs font-extrabold text-brand-muted">
                <th className="p-4 text-right">الشحنة</th>
                <th className="p-4 text-right">العميل</th>
                <th className="p-4 text-right">التحصيل</th>
                <th className="p-4 text-right">ربح التوصيل</th>
                <th className="p-4 text-right">الحالة</th>
              </tr>
            </thead>
            <tbody>
              {myShipments.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-brand-border last:border-b-0"
                >
                  <td dir="ltr" className="p-4 font-extrabold text-brand-dark text-right">
                    {s.orderNumber}
                  </td>
                  <td className="p-4 text-xs text-brand-textSecondary">
                    {s.customerName}
                  </td>
                  <td className="p-4 font-bold text-brand-dark">
                    {s.paymentType === 'cod'
                      ? formatPrice(s.codAmount)
                      : ar.courierPortal.shipments.prepaidLabel}
                  </td>
                  <td className="p-4 font-extrabold text-brand-success">
                    {formatPrice(s.deliveryFee)}
                  </td>
                  <td className="p-4">
                    <Badge
                      variant={s.status === 'delivered' ? 'success' : 'accent'}
                      dot
                    >
                      {statusCopy[s.status]}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={Boolean(payModal)}
        onClose={closePayModal}
        title="سداد نسبة المنصة (٥٪)"
      >
        {payModal && (
          <div className="space-y-4">
            <p className="text-sm text-brand-dark">
              سداد نسبة المنصة (٥٪) عن فترة <strong>{payModal.period}</strong> بقيمة{' '}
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
                  accept="image/jpeg,image/png,image/webp,image/gif"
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

export default CourierEarnings;
