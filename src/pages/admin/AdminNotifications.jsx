import { useState } from 'react';
import { Send, CheckCircle2, Bell } from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Select } from '../../components/ui/Select.jsx';
import { Badge } from '../../components/ui/Badge.jsx';

const TARGET_OPTIONS = [
  { value: 'الجميع', label: 'جميع المستخدمين' },
  { value: 'العملاء', label: 'العملاء فقط' },
  { value: 'الحرفيين', label: 'الحرفيين والورش' },
  { value: 'المندوبين', label: 'مندوبي التوصيل' },
];

export function AdminNotifications() {
  const { sentNotifications, sendNotification } = useAdminStore();
  const [target, setTarget] = useState('الجميع');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    sendNotification({ target, title: title.trim(), message: message.trim() });
    setTitle('');
    setMessage('');
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  return (
    <div className="space-y-8">
      <SectionHeading
        title="إرسال إشعارات للمستخدمين"
        subtitle="أرسل تنبيهات أو عروضاً فورية إلى أي فئة في المنصة."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-6 p-6 overflow-visible">
          <h2 className="text-base font-extrabold text-brand-dark mb-4">
            إشعار جديد
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <span className="block text-xs font-bold text-brand-dark mb-1.5">
                الفئة المستهدفة
              </span>
              <Select
                value={target}
                onChange={setTarget}
                options={TARGET_OPTIONS}
                className="w-full"
              />
            </div>

            <Input
              id="adm-notif-title"
              label="عنوان الإشعار"
              placeholder="مثال: عرض نهاية الأسبوع ١٥٪"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <div>
              <label
                htmlFor="adm-notif-msg"
                className="block text-xs font-bold text-brand-dark mb-1.5"
              >
                نص الإشعار
              </label>
              <textarea
                id="adm-notif-msg"
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="اكتب محتوى الإشعار هنا..."
                className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary resize-y"
                required
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <Button type="submit" variant="primary" size="md">
                <Send className="w-4 h-4" />
                <span>إرسال الإشعار</span>
              </Button>
              {sent && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-brand-success">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم الإرسال بنجاح</span>
                </span>
              )}
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-6 p-6">
          <h2 className="text-base font-extrabold text-brand-dark mb-4">
            سجل الإشعارات المرسلة
          </h2>
          <div className="space-y-3">
            {sentNotifications.map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-lg bg-brand-cream/70 border border-brand-border space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-dark">
                    <Bell className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{item.title}</span>
                  </span>
                  <Badge variant="accent">{item.target}</Badge>
                </div>
                <p className="text-xs text-brand-textSecondary">{item.message}</p>
                <span className="text-[10px] text-brand-muted block">
                  {item.createdAt}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default AdminNotifications;
