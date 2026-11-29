import { useState } from 'react';
import { Search, Ban, CheckCircle2, Eye } from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { formatPrice, formatNumber } from '../../utils/formatPrice.js';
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

export function AdminSellers() {
  const { sellers, updateSellerStatus } = useAdminStore();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = sellers.filter((s) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      s.storeName.toLowerCase().includes(q) ||
      s.ownerName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          title="إدارة البائعين والورش"
          subtitle="تفعيل الورش الجديدة، استعراض تفاصيلها وصورها، أو حظر المتاجر المخالفة."
          className="mb-0"
        />
        <div className="w-full sm:w-64">
          <Input
            type="search"
            shape="pill"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث باسم الورشة..."
            rightIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((s) => {
          const st = STATUS_MAP[s.status] || STATUS_MAP.pending;
          const isBlocked = s.status === 'blocked';
          return (
            <Card key={s.id} className="p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={s.logo}
                    alt={s.storeName}
                    className="w-14 h-14 rounded-pill object-cover border-2 border-brand-accentSoft bg-brand-cream shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="text-base font-extrabold text-brand-dark truncate">
                      {s.storeName}
                    </h3>
                    <p className="text-xs text-brand-muted truncate">
                      {s.ownerName} · {s.city}
                    </p>
                    <p className="text-xs text-brand-primary font-bold mt-1">
                      {s.specialty} · {formatNumber(s.productsCount)} قطعة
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
                  onClick={() => setSelected(s)}
                  className="text-xs"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>التفاصيل</span>
                </Button>

                <div className="flex items-center gap-2">
                  {s.status !== 'approved' && (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => updateSellerStatus(s.id, 'approved')}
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
                      onClick={() => updateSellerStatus(s.id, 'blocked')}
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
        title={`تفاصيل الورشة: ${selected?.storeName || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-4 pb-4 border-b border-brand-border">
              <img
                src={selected.logo}
                alt={selected.storeName}
                className="w-16 h-16 rounded-pill object-cover border-2 border-brand-accentSoft bg-brand-cream"
              />
              <div>
                <h4 className="text-lg font-extrabold text-brand-dark">
                  {selected.storeName}
                </h4>
                <p className="text-xs text-brand-muted">
                  {selected.specialty} · {selected.city}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">اسم الصانع</span>
                <strong className="text-brand-dark">{selected.ownerName}</strong>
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
                  {selected.phone || '—'}
                </strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">إجمالي المبيعات</span>
                <strong className="text-brand-primary">
                  {formatPrice(selected.totalSales)} ({formatNumber(selected.productsCount)} قطعة)
                </strong>
              </div>
            </div>

            {selected.description && (
              <div className="p-3.5 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block mb-1">نبذة</span>
                <p className="text-brand-dark">{selected.description}</p>
              </div>
            )}

            {selected.sampleImages?.length > 0 && (
              <div className="space-y-2">
                <span className="text-xs font-bold text-brand-muted block">
                  صور أعمال ومنتجات الورشة
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {selected.sampleImages.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`عمل ${i + 1}`}
                      className="w-full h-24 rounded-lg object-cover border border-brand-border bg-brand-cream"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminSellers;
