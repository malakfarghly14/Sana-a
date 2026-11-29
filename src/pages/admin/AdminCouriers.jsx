import { useState } from 'react';
import { Search, Ban, CheckCircle2, Eye, Truck } from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

const STATUS_MAP = {
  approved: { label: 'مفعل', variant: 'success' },
  pending: { label: 'قيد المراجعة', variant: 'warning' },
  blocked: { label: 'محظور', variant: 'danger' },
};

export function AdminCouriers() {
  const { couriers, updateCourierStatus } = useAdminStore();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = couriers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q || c.name.toLowerCase().includes(q) || c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          title="إدارة المندوبين"
          subtitle="تفعيل مندوبي التوصيل، عرض ملفاتهم، أو حظر الحسابات."
          className="mb-0"
        />
        <div className="w-full sm:w-64">
          <Input
            type="search"
            shape="pill"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم المندوب أو المنطقة..."
            rightIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((c) => {
          const st = STATUS_MAP[c.status] || STATUS_MAP.pending;
          const isBlocked = c.status === 'blocked';
          return (
            <Card key={c.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  {c.avatar ? (
                    <img
                      src={c.avatar}
                      alt={c.name}
                      className="w-12 h-12 rounded-pill object-cover border border-brand-border bg-brand-cream shrink-0"
                    />
                  ) : (
                    <span className="w-12 h-12 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
                      <Truck className="w-5 h-5" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-brand-dark truncate">
                      {c.name}
                    </h3>
                    <p className="text-xs text-brand-muted truncate">
                      {c.city} · {c.vehicleType}
                    </p>
                    <p className="text-xs font-bold text-brand-primary mt-1">
                      رحلات مكتملة: {formatNumber(c.tripsCount)}
                    </p>
                  </div>
                </div>
                <Badge variant={st.variant} dot className="shrink-0">
                  {st.label}
                </Badge>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-brand-border">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSelected(c)}
                  className="text-xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>التفاصيل</span>
                </Button>

                <div className="flex items-center gap-2">
                  {c.status !== 'approved' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => updateCourierStatus(c.id, 'approved')}
                      className="text-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isBlocked ? 'فك الحظر' : 'تفعيل'}</span>
                    </Button>
                  )}
                  {!isBlocked && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => updateCourierStatus(c.id, 'blocked')}
                      className="text-xs"
                    >
                      <Ban className="w-3.5 h-3.5" />
                      <span>حظر</span>
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        size="lg"
        title={`تفاصيل المندوب: ${selected?.name || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3 pb-3 border-b border-brand-border">
              {selected.avatar ? (
                <img
                  src={selected.avatar}
                  alt={selected.name}
                  className="w-16 h-16 rounded-full object-cover border border-brand-border bg-brand-cream shrink-0"
                />
              ) : (
                <span className="w-16 h-16 rounded-full bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
                  <Truck className="w-7 h-7" />
                </span>
              )}
              <div>
                <h4 className="text-base font-extrabold text-brand-dark">
                  {selected.name}
                </h4>
                <p className="text-xs text-brand-muted">
                  {selected.city} · {selected.vehicleType}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">الاسم الكامل</span>
                <strong className="text-brand-dark">{selected.name}</strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">البريد الإلكتروني</span>
                <strong dir="ltr" className="text-brand-dark block text-right">
                  {selected.email}
                </strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">رقم الهاتف</span>
                <strong dir="ltr" className="text-brand-dark block text-right">
                  {selected.phone}
                </strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">منطقة التوصيل</span>
                <strong className="text-brand-dark">{selected.city}</strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">وسيلة التوصيل</span>
                <strong className="text-brand-dark">{selected.vehicleType}</strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">الرحلات المكتملة</span>
                <strong className="text-brand-primary">
                  {formatNumber(selected.tripsCount)}
                </strong>
              </div>
            </div>

            {(selected.vehicleImage || selected.nationalIdImage) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {selected.vehicleImage && (
                  <div className="p-2 rounded-lg border border-brand-border bg-brand-cream/40 space-y-1.5">
                    <img
                      src={selected.vehicleImage}
                      alt="صورة وسيلة التوصيل"
                      className="w-full h-28 rounded-md object-cover"
                    />
                    <span className="text-xs font-bold text-brand-dark block">
                      صورة وسيلة التوصيل
                    </span>
                  </div>
                )}
                {selected.nationalIdImage && (
                  <div className="p-2 rounded-lg border border-brand-border bg-brand-cream/40 space-y-1.5">
                    <img
                      src={selected.nationalIdImage}
                      alt="صورة البطاقة الشخصية"
                      className="w-full h-28 rounded-md object-cover"
                    />
                    <span className="text-xs font-bold text-brand-dark block">
                      صورة البطاقة الشخصية
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminCouriers;
