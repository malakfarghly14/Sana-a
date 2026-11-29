import { useState } from 'react';
import {
  Shield,
  Crown,
  UserPlus,
  CheckCircle2,
  Lock,
  Power,
  Trash2,
  Save,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore.js';
import { useAdminStore } from '../../store/adminStore.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

export function AdminProfile() {
  const { user, updateUserProfile } = useAuthStore();
  const {
    admins,
    updateAdminProfile,
    addAdmin,
    toggleAdminStatus,
    deleteAdmin,
  } = useAdminStore();

  const isHeadAdmin =
    user?.adminLevel === 'head' ||
    user?.id === 'usr_5' ||
    user?.email === 'admin@sonaa.eg';

  const [name, setName] = useState(user?.name || 'إدارة صُنعة');
  const [email, setEmail] = useState(user?.email || 'admin@sonaa.eg');
  const [phone, setPhone] = useState(user?.phone || '+201000000001');
  const [roleLabel, setRoleLabel] = useState(
    user?.roleLabel ||
      (isHeadAdmin ? 'Head Admin — المدير الرئيسي' : 'أدمن منصة')
  );
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState(null);

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminRole, setNewAdminRole] = useState('مشرف منصة');
  const [newAdminPass, setNewAdminPass] = useState('');

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (newPassword && newPassword !== confirmPassword) {
      setProfileMsg({
        type: 'error',
        text: 'كلمتا المرور غير متطابقتين.',
      });
      return;
    }

    const updates = {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      roleLabel: roleLabel.trim(),
    };
    updateUserProfile(updates);
    if (user?.id) {
      updateAdminProfile(user.id, updates);
    }
    setNewPassword('');
    setConfirmPassword('');
    setProfileMsg({
      type: 'success',
      text: 'تم حفظ تعديلات ملفك الشخصي بنجاح.',
    });
  };

  const handleCreateAdmin = (e) => {
    e.preventDefault();
    if (!isHeadAdmin) return;
    if (!newAdminName.trim() || !newAdminEmail.trim()) return;

    addAdmin({
      name: newAdminName.trim(),
      email: newAdminEmail.trim(),
      phone: newAdminPhone.trim(),
      roleLabel: newAdminRole.trim() || 'أدمن منصة',
    });

    setNewAdminName('');
    setNewAdminEmail('');
    setNewAdminPhone('');
    setNewAdminRole('مشرف منصة');
    setNewAdminPass('');
    setAddModalOpen(false);
  };

  return (
    <div className="space-y-8">
      <SectionHeading
        title="ملف الأدمن وإدارة الفريق"
        subtitle="تعديل بيانات حسابك الشخصي وإدارة صلاحيات الأدمن."
      />

      {/* Profile Summary Header */}
      <Card className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-brand-primary text-brand-textLight flex items-center justify-center text-2xl font-extrabold shrink-0">
            {(name || 'أ').charAt(0)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-extrabold text-brand-dark">{name}</h2>
              <Badge variant={isHeadAdmin ? 'accent' : 'primary'}>
                {isHeadAdmin ? (
                  <span className="inline-flex items-center gap-1">
                    <Crown className="w-3.5 h-3.5" />
                    <span>Head Admin</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <Shield className="w-3.5 h-3.5" />
                    <span>أدمن</span>
                  </span>
                )}
              </Badge>
            </div>
            <p className="text-xs text-brand-muted mt-1">{roleLabel}</p>
            <p dir="ltr" className="text-xs font-bold text-brand-primary mt-0.5 text-right">
              {email}
            </p>
          </div>
        </div>
      </Card>

      {/* Edit Own Profile Form */}
      <Card className="p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base font-extrabold text-brand-dark">
            تعديل بياناتي الشخصية
          </h3>
          <p className="text-xs text-brand-muted mt-0.5">
            يمكنك تحديث الاسم، البريد الإلكتروني، رقم الهاتف، وكلمة المرور.
          </p>
        </div>

        {profileMsg && (
          <div
            className={`p-3 rounded-lg text-xs font-bold flex items-center gap-2 ${
              profileMsg.type === 'success'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-rose-50 text-brand-danger border border-rose-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{profileMsg.text}</span>
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="adm-prof-name"
              label="الاسم الكامل"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id="adm-prof-email"
              type="email"
              label="البريد الإلكتروني"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              id="adm-prof-phone"
              label="رقم الهاتف"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Input
              id="adm-prof-role"
              label="المسمى الوظيفي"
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
            />
            <Input
              id="adm-prof-pass"
              type="password"
              label="كلمة مرور جديدة (اختياري)"
              placeholder="اتركه فارغاً للإبقاء على الحالية"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              id="adm-prof-confirm"
              type="password"
              label="تأكيد كلمة المرور الجديدة"
              placeholder="أعد كتابة كلمة المرور"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" size="md">
              <Save className="w-4 h-4" />
              <span>حفظ التعديلات</span>
            </Button>
          </div>
        </form>
      </Card>

      {/* Head Admin Only: Manage Admins */}
      {isHeadAdmin ? (
        <Card className="p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-brand-dark flex items-center gap-2">
                <Crown className="w-4 h-4 text-brand-primary" />
                <span>إدارة فريق الأدمن (صلاحية Head Admin فقط)</span>
              </h3>
              <p className="text-xs text-brand-muted mt-0.5">
                بصفتك المدير الرئيسي (Head Admin)، يمكنك إضافة حسابات أدمن جديدة أو إيقافها.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => setAddModalOpen(true)}
            >
              <UserPlus className="w-4 h-4" />
              <span>إضافة أدمن جديد</span>
            </Button>
          </div>

          <div className="divide-y divide-brand-border">
            {admins.map((adm) => {
              const isHead = adm.adminLevel === 'head';
              const isActive = adm.status === 'active';
              return (
                <div
                  key={adm.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-extrabold shrink-0 ${
                        isHead
                          ? 'bg-brand-primary text-brand-textLight'
                          : 'bg-brand-accentSoft text-brand-primary'
                      }`}
                    >
                      {adm.name.charAt(0)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-extrabold text-brand-dark truncate">
                          {adm.name}
                        </p>
                        <Badge variant={isHead ? 'accent' : 'neutral'}>
                          {isHead ? 'Head Admin' : 'أدمن'}
                        </Badge>
                        <Badge variant={isActive ? 'success' : 'danger'} dot>
                          {isActive ? 'مفعّل' : 'موقوف'}
                        </Badge>
                      </div>
                      <p className="text-xs text-brand-muted truncate">
                        {adm.roleLabel} · {adm.email} · {adm.phone}
                      </p>
                    </div>
                  </div>

                  {!isHead && (
                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toggleAdminStatus(adm.id)}
                        className="text-xs"
                      >
                        <Power className="w-3.5 h-3.5" />
                        <span>{isActive ? 'إيقاف' : 'تفعيل'}</span>
                      </Button>
                      <button
                        type="button"
                        onClick={() => deleteAdmin(adm.id)}
                        aria-label="حذف الأدمن"
                        className="p-2 rounded-lg border border-brand-border text-brand-muted hover:text-brand-danger hover:border-brand-danger cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      ) : (
        <Card className="p-5 sm:p-6 flex items-center gap-3 bg-brand-cream/60">
          <div className="w-11 h-11 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center shrink-0 text-brand-muted">
            <Lock className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-brand-dark">
              إدارة حسابات الأدمن مقصورة على Head Admin فقط
            </h3>
            <p className="text-xs text-brand-muted mt-0.5">
              يمكنك تعديل بياناتك الشخصية أعلاه، بينما يقتصر إضافة أو حذف حسابات الأدمن على المدير الرئيسي للمنصة.
            </p>
          </div>
        </Card>
      )}

      {/* Add Admin Modal (Head Admin only) */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="إضافة أدمن جديد"
      >
        <form onSubmit={handleCreateAdmin} className="space-y-4">
          <Input
            id="new-adm-name"
            label="الاسم الكامل"
            placeholder="مثال: كريم سامي"
            value={newAdminName}
            onChange={(e) => setNewAdminName(e.target.value)}
            required
          />
          <Input
            id="new-adm-email"
            type="email"
            label="البريد الإلكتروني"
            placeholder="kareem.admin@sonaa.eg"
            value={newAdminEmail}
            onChange={(e) => setNewAdminEmail(e.target.value)}
            required
          />
          <Input
            id="new-adm-phone"
            label="رقم الهاتف"
            placeholder="01012345678"
            value={newAdminPhone}
            onChange={(e) => setNewAdminPhone(e.target.value)}
            required
          />
          <Input
            id="new-adm-role"
            label="المسمى الوظيفي"
            placeholder="مثال: مشرف طلبات وشكاوى"
            value={newAdminRole}
            onChange={(e) => setNewAdminRole(e.target.value)}
          />
          <Input
            id="new-adm-pass"
            type="password"
            label="كلمة المرور المبدئية"
            placeholder="••••••••"
            value={newAdminPass}
            onChange={(e) => setNewAdminPass(e.target.value)}
            required
          />
          <Button type="submit" variant="primary" size="md" className="w-full">
            إنشاء حساب الأدمن
          </Button>
        </form>
      </Modal>
    </div>
  );
}

export default AdminProfile;
