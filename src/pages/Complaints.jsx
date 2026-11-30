import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api.js';
import { useAuthStore } from '../store/authStore.js';
import { SectionHeading } from '../components/ui/SectionHeading.jsx';
import { Card } from '../components/ui/Card.jsx';
import { Badge } from '../components/ui/Badge.jsx';

const STATUS_MAP = {
  open: { label: 'مفتوحة', variant: 'danger' },
  in_progress: { label: 'قيد المتابعة', variant: 'warning' },
  resolved: { label: 'تم الحل', variant: 'success' },
};

export function Complaints() {
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({ subject: '', description: '', orderId: '' });
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    api.get('/complaints')
      .then((res) => setComplaints(res.data?.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.subject.trim() || !form.description.trim()) return;
    setSending(true);
    setMsg('');
    try {
      await api.post('/complaints', {
        subject: form.subject.trim(),
        description: form.description.trim(),
        orderId: form.orderId.trim() || null,
      });
      setMsg('✅ تم إرسال شكواك بنجاح. سيتواصل معك الفريق قريبًا.');
      setForm({ subject: '', description: '', orderId: '' });
      // Reload
      const res = await api.get('/complaints');
      setComplaints(res.data?.data || []);
    } catch {
      setMsg('❌ حدث خطأ أثناء الإرسال. حاول مرة أخرى.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-10">
      <SectionHeading
        title="شكاواي"
        subtitle="يمكنك تقديم شكوى وسيرد عليك فريق الإدارة في أقرب وقت."
      />

      {/* New Complaint Form */}
      <Card className="p-6 space-y-4">
        <h3 className="font-bold text-brand-dark text-base">تقديم شكوى جديدة</h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-brand-muted mb-1">الموضوع *</label>
            <input
              type="text"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              placeholder="مثال: مشكلة في الطلب أو المنتج..."
              className="w-full border border-brand-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-brand-muted mb-1">رقم الطلب (اختياري)</label>
            <input
              type="text"
              value={form.orderId}
              onChange={(e) => setForm((f) => ({ ...f, orderId: e.target.value }))}
              placeholder="مثال: ord_... (اتركه فارغًا لو مش متعلق بطلب)"
              className="w-full border border-brand-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-brand-muted mb-1">تفاصيل الشكوى *</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              rows={4}
              placeholder="اشرح مشكلتك بالتفصيل..."
              className="w-full border border-brand-border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary"
              required
            />
          </div>
          {msg && <p className="text-sm">{msg}</p>}
          <button
            type="submit"
            disabled={sending}
            className="w-full py-2 bg-brand-primary text-white rounded-lg font-bold text-sm hover:bg-brand-dark disabled:opacity-50 transition-colors"
          >
            {sending ? 'جارٍ الإرسال...' : 'إرسال الشكوى'}
          </button>
        </form>
      </Card>

      {/* Previous Complaints */}
      <div className="space-y-4">
        <h3 className="font-bold text-brand-dark text-base">شكاواي السابقة</h3>
        {loading ? (
          <p className="text-sm text-brand-muted">جارٍ التحميل...</p>
        ) : complaints.length === 0 ? (
          <p className="text-sm text-brand-muted">لا توجد شكاوى سابقة.</p>
        ) : (
          complaints.map((cmp) => (
            <Card key={cmp.id} className="p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-sm text-brand-dark">{cmp.subject}</span>
                <Badge variant={STATUS_MAP[cmp.status]?.variant || 'neutral'} dot>
                  {STATUS_MAP[cmp.status]?.label || cmp.status}
                </Badge>
              </div>
              <p className="text-xs text-brand-muted">{new Date(cmp.created_at).toLocaleDateString('ar-EG')}</p>
              <p className="text-sm text-brand-textSecondary leading-relaxed">{cmp.description}</p>
              {cmp.admin_reply && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
                  <span className="font-bold">رد الإدارة: </span>{cmp.admin_reply}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default Complaints;
