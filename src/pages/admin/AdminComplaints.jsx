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

export function AdminComplaints() {
  const { complaints, updateComplaintStatus } = useAdminStore();

  return (
    <div className="space-y-6">
      <SectionHeading
        title="الشكاوى والدعم الفني"
        subtitle="مراجعة شكاوى العملاء والبائعين وتحديث حالة معالجتها."
      />

      <div className="space-y-4">
        {complaints.map((cmp) => (
          <Card key={cmp.id} className="p-5 overflow-visible">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-brand-border">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-extrabold text-brand-dark">
                  {cmp.senderName}
                </span>
                <Badge variant="neutral">{cmp.senderRole}</Badge>
                <span className="text-xs text-brand-muted">· {cmp.createdAt}</span>
              </div>

              <Badge variant={BADGE_MAP[cmp.status] || 'neutral'} dot>
                {COMPLAINT_STATUSES.find((s) => s.value === cmp.status)?.label}
              </Badge>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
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
          </Card>
        ))}
      </div>
    </div>
  );
}

export default AdminComplaints;
