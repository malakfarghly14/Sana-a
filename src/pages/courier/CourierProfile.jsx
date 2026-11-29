import { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Truck,
  Pencil,
  User,
  Phone,
  Mail,
  MapPin,
  CreditCard,
  AlertTriangle,
  Camera,
} from 'lucide-react';
import { useCourierStore } from '../../store/courierStore.js';
import { useAuthStore } from '../../store/authStore.js';
import { useToastStore } from '../../store/toastStore.js';
import { uploadImage, getMediaUrl } from '../../services/mediaService.js';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Input } from '../../components/ui/Input.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';

export function CourierProfile() {
  const { profile, updateProfile } = useCourierStore();
  const { user, loginWithUser } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);
  const copy = ar.courierPortal.profile;

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(profile);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deletionRequested, setDeletionRequested] = useState(false);

  useEffect(() => {
    if (!isEditing) {
      setForm(profile);
    }
  }, [profile, isEditing]);

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const lowerName = file.name.toLowerCase();
    if (lowerName.endsWith('.heic') || lowerName.endsWith('.heif')) {
      showToast({
        title: 'صيغة HEIC غير مدعومة في المتصفح، يرجى اختيار صورة JPG أو PNG',
      });
      event.target.value = '';
      return;
    }
    const localPreview = URL.createObjectURL(file);
    setUploadingPhoto(true);
    try {
      const uploaded = await uploadImage(file).catch(() => null);
      const avatarFileId = uploaded?.id || null;
      const avatarUrl = avatarFileId ? getMediaUrl(avatarFileId) : localPreview;
      await updateProfile({ avatar: avatarUrl, avatarFileId });
      setForm((prev) => ({ ...prev, avatar: avatarUrl, avatarFileId }));
      showToast({ title: 'تم تحديث صورتك الشخصية وحفظها بنجاح' });
    } finally {
      setUploadingPhoto(false);
      event.target.value = '';
    }
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    updateProfile(form);
    if (user) {
      loginWithUser({
        ...user,
        name: form.name,
        email: form.email,
        phone: form.phone,
      });
    }
    setIsEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleStartEdit = () => {
    setForm(profile);
    setIsEditing(true);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <SectionHeading
          title={copy.title}
          subtitle={copy.subtitle}
          className="mb-0"
        />

        {!isEditing && (
          <Button variant="primary" size="md" onClick={handleStartEdit}>
            <Pencil className="w-4 h-4" />
            <span>{copy.editButton}</span>
          </Button>
        )}
      </div>

      {saved && (
        <div className="rounded-lg bg-brand-successBg border border-brand-success/20 px-4 py-3 text-xs font-bold text-brand-success flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{copy.savedMessage}</span>
        </div>
      )}

      <Card className="overflow-hidden">
        {/* Top Banner */}
        <div className="relative h-32 bg-gradient-to-l from-brand-dark via-brand-darkSoft to-brand-primary/80 p-6 flex items-start justify-end">
          <Badge variant="success" dot>
            {copy.verifiedBadge}
          </Badge>
          <div className="absolute -bottom-10 right-6 w-20 h-20 rounded-pill bg-brand-accentSoft text-brand-primary border-4 border-brand-surface shadow-md flex items-center justify-center overflow-visible">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-full h-full rounded-pill object-cover"
              />
            ) : (
              <Truck className="w-9 h-9" />
            )}
            <label
              title="تغيير الصورة الشخصية"
              className="absolute -bottom-1 -left-1 w-7 h-7 rounded-full bg-brand-primary text-brand-textLight border-2 border-brand-surface flex items-center justify-center shadow cursor-pointer hover:bg-brand-primaryHover transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
                onChange={handleAvatarUpload}
                disabled={uploadingPhoto}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="pt-14 px-6 sm:px-8 pb-8">
          {!isEditing ? (
            <div className="space-y-6">
              <div>
                <h2 className="text-2xl font-extrabold text-brand-dark">
                  {profile.name}
                </h2>
                <p className="text-sm text-brand-primary font-bold mt-1">
                  {profile.vehicleType} · {profile.city}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-brand-border">
                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <User className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.name}</span>
                  </span>
                  <p className="text-sm font-extrabold text-brand-dark">
                    {profile.name}
                  </p>
                </div>

                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <MapPin className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.city}</span>
                  </span>
                  <p className="text-sm font-extrabold text-brand-dark">
                    {profile.city}
                  </p>
                </div>

                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <Truck className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.vehicleType}</span>
                  </span>
                  <p className="text-sm font-extrabold text-brand-dark">
                    {profile.vehicleType}
                  </p>
                </div>

                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <Phone className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.phone}</span>
                  </span>
                  <p dir="ltr" className="text-sm font-extrabold text-brand-dark text-right">
                    {profile.phone}
                  </p>
                </div>

                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <Mail className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.email}</span>
                  </span>
                  <p dir="ltr" className="text-sm font-extrabold text-brand-dark truncate text-right">
                    {profile.email}
                  </p>
                </div>

                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <CreditCard className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.nationalId}</span>
                  </span>
                  <p dir="ltr" className="text-sm font-extrabold text-brand-dark text-right">
                    {profile.nationalId}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="cp-name"
                  label={copy.name}
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                />
                <Input
                  id="cp-phone"
                  label={copy.phone}
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="cp-email"
                  type="email"
                  label={copy.email}
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                <Input
                  id="cp-city"
                  label={copy.city}
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="cp-vehicle"
                  label={copy.vehicleType}
                  value={form.vehicleType}
                  onChange={(e) => handleChange('vehicleType', e.target.value)}
                />
                <Input
                  id="cp-nid"
                  label={copy.nationalId}
                  value={form.nationalId}
                  onChange={(e) => handleChange('nationalId', e.target.value)}
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={() => setIsEditing(false)}
                >
                  {copy.cancelEditButton}
                </Button>
                <Button type="submit" variant="primary" size="md" className="px-8">
                  {copy.saveButton}
                </Button>
              </div>
            </form>
          )}
        </div>
      </Card>

      {/* Account Deletion Request */}
      <Card className="p-6 border-brand-danger/30 bg-brand-surface">
        {deletionRequested ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-pill bg-brand-warningBg text-brand-warning flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-brand-dark">
                  {copy.deletionPendingTitle}
                </h3>
                <p className="text-xs text-brand-muted mt-1">
                  {copy.deletionPendingSub}
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setDeletionRequested(false)}
              className="shrink-0"
            >
              {copy.cancelDeletionButton}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-extrabold text-brand-danger mb-1">
                {copy.dangerTitle}
              </h3>
              <p className="text-xs sm:text-sm text-brand-muted">
                {copy.dangerSubtitle}
              </p>
            </div>

            <Button
              type="button"
              variant="danger"
              size="md"
              onClick={() => setDeleteModalOpen(true)}
              className="shrink-0"
            >
              {copy.deleteAccountButton}
            </Button>
          </div>
        )}
      </Card>

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title={copy.deleteModalTitle}
      >
        <div className="space-y-4">
          <div className="rounded-md bg-brand-dangerBg text-brand-danger p-4 text-xs font-bold leading-relaxed">
            {copy.deleteModalWarning}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setDeleteModalOpen(false)}
            >
              {copy.cancelEditButton}
            </Button>
            <Button
              type="button"
              variant="danger"
              size="md"
              onClick={() => {
                setDeletionRequested(true);
                setDeleteModalOpen(false);
              }}
            >
              {copy.confirmDeleteButton}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default CourierProfile;
