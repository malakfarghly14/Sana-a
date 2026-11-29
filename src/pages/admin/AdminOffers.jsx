import { useState } from 'react';
import { Tag, Plus, Trash2, Power, Users } from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { Input } from '../../components/ui/Input.jsx';

export function AdminOffers() {
  const { offers, addOffer, toggleOffer, deleteOffer } = useAdminStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [discountLabel, setDiscountLabel] = useState('');
  const [maxUses, setMaxUses] = useState('');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!code.trim() || !discountLabel.trim()) return;
    addOffer({
      code: code.trim(),
      discountLabel: discountLabel.trim(),
      maxUses: maxUses.trim(),
    });
    setCode('');
    setDiscountLabel('');
    setMaxUses('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          title="العروض والكوبونات"
          subtitle="إنشاء أكواد خصم بعدد استخدامات محدد أو مفتوح، وتفعيلها أو إيقافها."
          className="mb-0"
        />
        <Button variant="primary" size="md" onClick={() => setModalOpen(true)}>
          <Plus className="w-4 h-4" />
          <span>إضافة كوبون جديد</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {offers.map((offer) => {
          const hasLimit = typeof offer.maxUses === 'number' && offer.maxUses > 0;
          const isExhausted = hasLimit && offer.usageCount >= offer.maxUses;
          const remaining = hasLimit
            ? Math.max(0, offer.maxUses - offer.usageCount)
            : null;
          const progressPct = hasLimit
            ? Math.min(100, Math.round((offer.usageCount / offer.maxUses) * 100))
            : 0;

          return (
            <Card key={offer.id} className="p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-brand-primary">
                    <Tag className="w-4 h-4" />
                    <span dir="ltr">{offer.code}</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    {isExhausted && (
                      <Badge variant="danger" dot>
                        مكتمل الحد
                      </Badge>
                    )}
                    <Badge variant={offer.active ? 'success' : 'warning'} dot>
                      {offer.active ? 'مفعّل' : 'متوقف'}
                    </Badge>
                  </div>
                </div>

                <p className="text-base font-extrabold text-brand-dark">
                  {offer.discountLabel}
                </p>

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs text-brand-muted">
                    <span className="inline-flex items-center gap-1 font-bold">
                      <Users className="w-3.5 h-3.5 text-brand-primary" />
                      {hasLimit ? (
                        <span>
                          الاستخدام: {formatNumber(offer.usageCount)} من{' '}
                          {formatNumber(offer.maxUses)}
                        </span>
                      ) : (
                        <span>
                          عدد مرات الاستخدام: {formatNumber(offer.usageCount)} (مفتوح)
                        </span>
                      )}
                    </span>
                    {hasLimit && (
                      <span className="font-bold text-brand-dark">
                        متبقي {formatNumber(remaining)}
                      </span>
                    )}
                  </div>

                  {hasLimit && (
                    <div className="w-full h-1.5 rounded-pill bg-brand-cream overflow-hidden">
                      <div
                        className={`h-full rounded-pill transition-all ${
                          isExhausted ? 'bg-brand-danger' : 'bg-brand-primary'
                        }`}
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-brand-border">
                <button
                  type="button"
                  onClick={() => toggleOffer(offer.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-brand-border px-3 py-1.5 text-xs font-bold text-brand-dark hover:border-brand-primary cursor-pointer"
                >
                  <Power className="w-3.5 h-3.5" />
                  <span>{offer.active ? 'إيقاف' : 'تفعيل'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteOffer(offer.id)}
                  aria-label="حذف"
                  className="p-1.5 rounded-md border border-brand-border text-brand-muted hover:text-brand-danger hover:border-brand-danger cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="إضافة كود خصم جديد"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            id="adm-offer-code"
            label="كود الخصم (بالإنجليزية)"
            placeholder="مثال: EID25"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            required
          />
          <Input
            id="adm-offer-label"
            label="وصف الخصم"
            placeholder="مثال: ٢٥٪ خصم على كل الحرف"
            value={discountLabel}
            onChange={(e) => setDiscountLabel(e.target.value)}
            required
          />
          <div>
            <Input
              id="adm-offer-max-uses"
              type="number"
              min="1"
              label="الحد الأقصى لعدد مرات الاستخدام (اختياري)"
              placeholder="مثال: 50 (اتركه فارغاً للاستخدام المفتوح)"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
            />
            <p className="text-[11px] text-brand-muted mt-1">
              حدد عدداً معيناً من العملاء/الطلبات المستفيدة من الكود، أو اتركه فارغاً ليكون مفتوحاً.
            </p>
          </div>
          <Button type="submit" variant="primary" size="md" className="w-full">
            حفظ الكوبون
          </Button>
        </form>
      </Modal>
    </div>
  );
}

export default AdminOffers;
