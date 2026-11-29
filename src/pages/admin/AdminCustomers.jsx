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

export function AdminCustomers() {
  const { customers, toggleCustomerBlock } = useAdminStore();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = customers.filter((c) => {
    const q = search.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <SectionHeading
          title="إدارة العملاء"
          subtitle="استعرض حسابات العملاء وتفاصيلهم مع إمكانية الحظر أو فك الحظر."
          className="mb-0"
        />
        <div className="w-full sm:w-64">
          <Input
            type="search"
            shape="pill"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث عن عميل..."
            rightIcon={<Search className="w-4 h-4" />}
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="divide-y divide-brand-border md:hidden">
          {filtered.map((c) => {
            const blocked = c.status === 'blocked';
            return (
              <div key={c.id} className="p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary font-extrabold text-sm flex items-center justify-center shrink-0">
                      {c.name.charAt(0)}
                    </span>
                    <div>
                      <p className="font-extrabold text-brand-dark text-sm">{c.name}</p>
                      <p className="text-xs text-brand-muted">{c.city}</p>
                    </div>
                  </div>
                  <Badge variant={blocked ? 'danger' : 'success'} dot>
                    {blocked ? 'محظور' : 'نشط'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-2 text-xs pt-1">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelected(c)}
                    className="text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>التفاصيل</span>
                  </Button>
                  <Button
                    variant={blocked ? 'secondary' : 'danger'}
                    size="sm"
                    onClick={() => toggleCustomerBlock(c.id)}
                    className="text-xs"
                  >
                    {blocked ? 'فك الحظر' : 'حظر'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="border-b border-brand-border bg-brand-cream/60 text-xs font-extrabold text-brand-muted">
                <th className="p-4 text-right">العميل</th>
                <th className="p-4 text-right">المدينة</th>
                <th className="p-4 text-right">الطلبات</th>
                <th className="p-4 text-right">إجمالي الإنفاق</th>
                <th className="p-4 text-right">الحالة</th>
                <th className="p-4 text-left">إجراء</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c) => {
                const blocked = c.status === 'blocked';
                return (
                  <tr key={c.id} className="border-b border-brand-border last:border-b-0">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-pill bg-brand-accentSoft text-brand-primary font-extrabold text-sm flex items-center justify-center shrink-0">
                          {c.name.charAt(0)}
                        </span>
                        <div>
                          <p className="font-extrabold text-brand-dark">{c.name}</p>
                          <p className="text-xs text-brand-muted">{c.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-xs text-brand-muted">{c.city}</td>
                    <td className="p-4 font-bold">{formatNumber(c.ordersCount)}</td>
                    <td className="p-4 font-bold text-brand-primary">{formatPrice(c.totalSpent)}</td>
                    <td className="p-4">
                      <Badge variant={blocked ? 'danger' : 'success'} dot>
                        {blocked ? 'محظور' : 'نشط'}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelected(c)}
                          className="text-xs"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>التفاصيل</span>
                        </Button>
                        <Button
                          variant={blocked ? 'secondary' : 'danger'}
                          size="sm"
                          onClick={() => toggleCustomerBlock(c.id)}
                          className="text-xs"
                        >
                          {blocked ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Ban className="w-3.5 h-3.5" />}
                          <span>{blocked ? 'فك الحظر' : 'حظر'}</span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`بيانات العميل: ${selected?.name || ''}`}
      >
        {selected && (
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">الاسم</span>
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
                <span className="text-xs text-brand-muted block">العنوان / المدينة</span>
                <strong className="text-brand-dark">{selected.city}</strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">عدد الطلبات</span>
                <strong className="text-brand-dark">{formatNumber(selected.ordersCount)}</strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">إجمالي الإنفاق</span>
                <strong className="text-brand-primary">{formatPrice(selected.totalSpent)}</strong>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminCustomers;
