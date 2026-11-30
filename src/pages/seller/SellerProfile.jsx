import { useState, useEffect } from 'react';
import {
  Upload,
  CheckCircle2,
  Pencil,
  MapPin,
  Phone,
  Mail,
  User,
  AlertTriangle,
} from 'lucide-react';
import coverImg from '../../assets/images/hero.jpg';
import { useSellerStore } from '../../store/sellerStore.js';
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

export function SellerProfile() {
  const {
    profile,
    updateProfile,
    requestAccountDeletion,
    cancelAccountDeletion,
  } = useSellerStore();
  const { user, loginWithUser } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);
  const copy = ar.sellerPortal.profile;

  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState(profile);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');

  useEffect(() => {
    if (!isEditing) {
      setForm(profile);
    }
  }, [profile, isEditing]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoChange = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setUploadingLogo(true);
    try {
      const uploaded = await uploadImage(file);
      const logoFileId = uploaded?.id;
      if (logoFileId) {
        const logoUrl = getMediaUrl(logoFileId);
        await updateProfile({ logo: logoUrl, logoFileId });
        setForm((prev) => ({ ...prev, logo: logoUrl, logoFileId }));
        showToast({ title: 'تم رفع وحفظ شعار الورشة بنجاح' });
      }
    } catch {
      showToast({ title: 'تعذر رفع الصورة، حاول مرة أخرى' });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    updateProfile(form);
    if (user) {
      loginWithUser({
        ...user,
        name: form.ownerName,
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

  const handleConfirmDelete = (event) => {
    event.preventDefault();
    requestAccountDeletion(deleteReason);
    setDeleteModalOpen(false);
    setDeleteReason('');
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

      {/* Main Workshop Profile Card (Full width, View or Edit mode) */}
      <Card className="overflow-hidden">
        {/* Workshop Cover Banner */}
        <div className="relative h-44 bg-brand-creamDark">
          <img
            src={coverImg}
            alt={profile.storeName}
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-brand-dark/65 via-brand-dark/20 to-transparent"
            aria-hidden="true"
          />
          <div className="absolute -bottom-11 right-6">
            <img
              src={isEditing ? form.logo : profile.logo}
              alt={profile.storeName}
              className="w-24 h-24 rounded-pill object-cover border-4 border-brand-surface bg-brand-cream shadow-md"
            />
          </div>
          <div className="absolute top-4 left-4">
            <Badge variant="success" dot>
              {copy.verifiedBadge}
            </Badge>
          </div>
        </div>

        <div className="pt-14 px-6 sm:px-8 pb-8">
          {!isEditing ? (
            <div className="space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-3 mb-2">
                  <h2 className="text-2xl font-extrabold text-brand-dark">
                    {profile.storeName}
                  </h2>
                  <Badge variant="accent">{profile.specialty}</Badge>
                </div>
                <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed max-w-3xl">
                  {profile.description}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-4 border-t border-brand-border">
                <div className="rounded-lg bg-brand-cream/70 border border-brand-border p-4">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-brand-muted mb-1">
                    <User className="w-3.5 h-3.5 text-brand-primary" />
                    <span>{copy.ownerName}</span>
                  </span>
                  <p className="text-sm font-extrabold text-brand-dark">
                    {profile.ownerName}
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
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="flex items-center gap-4 pb-4 border-b border-brand-border">
                <label
                  htmlFor="seller-profile-logo"
                  className="inline-flex items-center gap-2 rounded-md border border-brand-border bg-brand-cream px-4 py-2 text-xs font-bold text-brand-dark hover:border-brand-primary transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4 text-brand-primary" />
                  <span>{copy.changeLogo}</span>
                </label>
                <input
                  id="seller-profile-logo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="sr-only"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="sp-owner"
                  label={copy.ownerName}
                  value={form.ownerName}
                  onChange={(e) => handleChange('ownerName', e.target.value)}
                />
                <Input
                  id="sp-store"
                  label={copy.storeName}
                  value={form.storeName}
                  onChange={(e) => handleChange('storeName', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="sp-email"
                  type="email"
                  label={copy.email}
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                <Input
                  id="sp-phone"
                  label={copy.phone}
                  value={form.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  id="sp-specialty"
                  label={copy.specialty}
                  value={form.specialty}
                  onChange={(e) => handleChange('specialty', e.target.value)}
                />
                <Input
                  id="sp-city"
                  label={copy.city}
                  value={form.city}
                  onChange={(e) => handleChange('city', e.target.value)}
                />
              </div>

              <div>
                <label
                  htmlFor="sp-desc"
                  className="block text-xs font-bold text-brand-dark mb-1.5"
                >
                  {copy.description}
                </label>
                <textarea
                  id="sp-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => handleChange('description', e.target.value)}
                  className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary resize-y"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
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

      {/* Account Deletion Request Card */}
      <Card className="p-6 border-brand-danger/30 bg-brand-surface">
        {profile.deletionRequested ? (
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
              onClick={cancelAccountDeletion}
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
        <form onSubmit={handleConfirmDelete} className="space-y-4">
          <div className="rounded-md bg-brand-dangerBg text-brand-danger p-4 text-xs font-bold leading-relaxed">
            {copy.deleteModalWarning}
          </div>

          <div>
            <label
              htmlFor="delete-reason"
              className="block text-xs font-bold text-brand-dark mb-1.5"
            >
              {copy.deleteReasonLabel}
            </label>
            <textarea
              id="delete-reason"
              rows={3}
              value={deleteReason}
              onChange={(e) => setDeleteReason(e.target.value)}
              placeholder={copy.deleteReasonPlaceholder}
              className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-danger resize-y"
            />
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
            <Button type="submit" variant="danger" size="md">
              {copy.confirmDeleteButton}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default SellerProfile;
