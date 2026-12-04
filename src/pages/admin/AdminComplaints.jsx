import { useState } from 'react';
import { useAdminStore } from '../../store/adminStore.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Select } from '../../components/ui/Select.jsx';

const COMPLAINT_STATUSES = [
  { value: 'open', label: 'مفتوحة' },
  { value: 'in_progress', label: 'قيد المتابعة' },
  { value: 'resolved', label: 'تم الحل' },
];

const BADGE_MAP = {
  open: 'danger',
  in_progress: 'warning',
  resolved: 'success',
};

function ComplaintCard({ cmp }) {
  const { updateComplaintStatus, replyToComplaint } = useAdminStore();
  const [replyText, setReplyText] = useState(cmp.adminReply || '');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(!!cmp.adminReply);

  const handleReply = async () => {
    if (!replyText.trim()) return;
    setSending(true);
    try {
      await replyToComplaint(cmp.id, replyText.trim());
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <Card className="p-5 overflow-visible space-y-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-brand-border">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-extrabold text-brand-dark">
            {cmp.senderName}
          </span>
          <Badge variant="neutral">{cmp.senderRole}</Badge>
          <span className="text-xs text-brand-muted">· {new Date(cmp.createdAt).toLocaleDateString('ar-EG')}</span>
        </div>
        <Badge variant={BADGE_MAP[cmp.status] || 'neutral'} dot>
          {COMPLAINT_STATUSES.find((s) => s.value === cmp.status)?.label || cmp.status}
        </Badge>
      </div>

      {/* Body */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div className="flex-1">
          <p className="text-xs font-bold text-brand-primary mb-1">
            {cmp.type} {cmp.orderNumber ? `(${cmp.orderNumber})` : ''}
          </p>
          <p className="text-sm text-brand-textSecondary leading-relaxed">
            {cmp.message}
          </p>
        </div>

        <Select
          value={cmp.status}
          onChange={(nextStatus) => updateComplaintStatus(cmp.id, nextStatus)}
          options={COMPLAINT_STATUSES}
          className="w-full sm:w-auto sm:min-w-[165px]"
        />
      </div>

      {/* Admin Reply Section */}
      {cmp.adminReply && sent && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-green-800">
          <span className="font-bold">ردك: </span>{cmp.adminReply}
        </div>
      )}

      <div className="border-t border-brand-border pt-3 space-y-2">
        <label className="block text-xs font-bold text-brand-muted">
          {sent ? 'تعديل الرد على العميل' : 'رد على العميل (سيصله كإشعار)'}
        </label>
        <div className="flex gap-2">
          <textarea
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            rows={2}
            placeholder="اكتب ردك هنا..."
            className="flex-1 border border-brand-border rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-brand-primary"
          />
          <button
            onClick={handleReply}
            disabled={sending || !replyText.trim()}
            className="px-4 py-2 bg-brand-primary text-white rounded-lg text-sm font-bold hover:bg-brand-dark disabled:opacity-50 transition-colors self-end"
          >
            {sending ? '...' : 'إرسال'}
          </button>
        </div>
      </div>
    </Card>
  );
}

export function AdminComplaints() {
  const { complaints } = useAdminStore();

  return (
    <div className="space-y-6">
      <SectionHeading
        title="الشكاوى والدعم الفني"
        subtitle="مراجعة شكاوى العملاء والحرفيين والرد عليهم مباشرة كإشعار."
      />

      {complaints.length === 0 ? (
        <p className="text-sm text-brand-muted text-center py-10">لا توجد شكاوى حتى الآن.</p>
      ) : (
        <div className="space-y-4">
          {complaints.map((cmp) => (
            <ComplaintCard key={cmp.id} cmp={cmp} />
          ))}
        </div>
      )}
    </div>
  );
}

export default AdminComplaints;
