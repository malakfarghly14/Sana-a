import { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  UserCheck,
  Eye,
  MapPin,
  Phone,
  Mail,
  Clock,
} from 'lucide-react';
import { useAdminStore } from '../../store/adminStore.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';
import { Badge } from '../../components/ui/Badge.jsx';
import { Button } from '../../components/ui/Button.jsx';
import { Modal } from '../../components/ui/Modal.jsx';
import { EmptyState } from '../../components/ui/EmptyState.jsx';

export function AdminApplications() {
  const { sellers, couriers, updateSellerStatus, updateCourierStatus } =
    useAdminStore();
  const [selectedApp, setSelectedApp] = useState(null);

  const pendingSellers = sellers
    .filter((s) => s.status === 'pending')
    .map((s) => ({ ...s, appType: 'seller' }));
  const pendingCouriers = couriers
    .filter((c) => c.status === 'pending')
    .map((c) => ({ ...c, appType: 'courier' }));

  const applications = [...pendingSellers, ...pendingCouriers];

  const handleDecision = (app, status) => {
    if (app.appType === 'seller') {
      updateSellerStatus(app.id, status);
    } else {
      updateCourierStatus(app.id, status);
    }
    setSelectedApp(null);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        title="طلبات التسجيل الجديدة"
        subtitle="مراجعة كافة تفاصيل طلبات انضمام الورش والحرفيين والمندوبين قبل التفعيل."
      />

      {applications.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="لا توجد طلبات قيد المراجعة حالياً"
          subtitle="تمت مراجعة جميع طلبات الانضمام."
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const isSeller = app.appType === 'seller';
            return (
              <Card key={app.id} className="p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-brand-border">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={isSeller ? 'accent' : 'primary'}>
                      {isSeller ? 'طلب ورشة / بائع' : 'طلب مندوب توصيل'}
                    </Badge>
                    <Badge variant="warning" dot>
                      قيد المراجعة
                    </Badge>
                  </div>

                  {app.submittedAt && (
                    <span className="inline-flex items-center gap-1 text-xs text-brand-muted">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{app.submittedAt}</span>
                    </span>
                  )}
                </div>

                <div className="flex items-start gap-3.5">
                  <img
                    src={isSeller ? app.logo : app.avatar}
                    alt={isSeller ? app.storeName : app.name}
                    className={`w-14 h-14 object-cover border border-brand-border bg-brand-cream shrink-0 ${
                      isSeller ? 'rounded-xl' : 'rounded-full'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-lg font-extrabold text-brand-dark mb-1">
                      {isSeller ? `${app.storeName} — ${app.ownerName}` : app.name}
                    </h3>
                    {isSeller && app.description && (
                      <p className="text-sm text-brand-textSecondary leading-relaxed mt-1">
                        {app.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Inline details grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  <div className="rounded-md bg-brand-cream/70 border border-brand-border p-3">
                    <span className="text-brand-muted block mb-0.5">
                      {isSeller ? 'التخصص الحرفي' : 'وسيلة التوصيل'}
                    </span>
                    <strong className="text-brand-dark">
                      {isSeller ? app.specialty : app.vehicleType}
                    </strong>
                  </div>

                  <div className="rounded-md bg-brand-cream/70 border border-brand-border p-3">
                    <span className="text-brand-muted inline-flex items-center gap-1 mb-0.5">
                      <MapPin className="w-3 h-3 text-brand-primary" />
                      <span>المدينة / المنطقة</span>
                    </span>
                    <strong className="text-brand-dark block">{app.city}</strong>
                  </div>

                  <div className="rounded-md bg-brand-cream/70 border border-brand-border p-3">
                    <span className="text-brand-muted inline-flex items-center gap-1 mb-0.5">
                      <Phone className="w-3 h-3 text-brand-primary" />
                      <span>رقم الهاتف</span>
                    </span>
                    <strong dir="ltr" className="text-brand-dark block text-right">
                      {app.phone || '—'}
                    </strong>
                  </div>

                  <div className="rounded-md bg-brand-cream/70 border border-brand-border p-3">
                    <span className="text-brand-muted inline-flex items-center gap-1 mb-0.5">
                      <Mail className="w-3 h-3 text-brand-primary" />
                      <span>
                        {isSeller ? 'البريد الإلكتروني' : 'الرقم القومي'}
                      </span>
                    </span>
                    <strong dir="ltr" className="text-brand-dark block truncate text-right">
                      {isSeller ? app.email : app.nationalId || '—'}
                    </strong>
                  </div>
                </div>

                {/* Attached verification / craft photos */}
                <div className="space-y-2">
                  <span className="text-xs font-bold text-brand-muted block">
                    {isSeller
                      ? 'صور الأعمال والمنتجات المرفقة:'
                      : 'المستندات وصورة المركبة المرفقة:'}
                  </span>
                  {isSeller ? (
                    <div className="flex flex-wrap items-center gap-2.5">
                      {(app.sampleImages || [app.logo]).filter(Boolean).map((img, i) => (
                        <img
                          key={i}
                          src={img}
                          alt={`نموذج ${i + 1}`}
                          className="w-20 h-16 rounded-lg object-cover border border-brand-border bg-brand-cream"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-w-md">
                      {app.nationalIdImage && (
                        <div className="space-y-1">
                          <img
                            src={app.nationalIdImage}
                            alt="صورة البطاقة الشخصية"
                            className="w-full h-16 rounded-lg object-cover border border-brand-border bg-brand-cream"
                          />
                          <span className="text-[11px] text-brand-muted block">
                            البطاقة الشخصية
                          </span>
                        </div>
                      )}
                      {app.vehicleImage && (
                        <div className="space-y-1">
                          <img
                            src={app.vehicleImage}
                            alt="صورة المركبة"
                            className="w-full h-16 rounded-lg object-cover border border-brand-border bg-brand-cream"
                          />
                          <span className="text-[11px] text-brand-muted block">
                            وسيلة التوصيل
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedApp(app)}
                    className="text-xs"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>عرض كل التفاصيل</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleDecision(app, 'blocked')}
                      className="text-brand-danger border-brand-danger/40"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>رفض</span>
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleDecision(app, 'approved')}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>موافقة وتفعيل</span>
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Full Application Details Modal */}
      <Modal
        isOpen={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        size="lg"
        title={
          selectedApp?.appType === 'seller'
            ? `تفاصيل طلب ورشة: ${selectedApp.storeName}`
            : `تفاصيل طلب مندوب: ${selectedApp?.name}`
        }
      >
        {selectedApp && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3 pb-3 border-b border-brand-border">
              <img
                src={
                  selectedApp.appType === 'seller'
                    ? selectedApp.logo
                    : selectedApp.avatar
                }
                alt={
                  selectedApp.appType === 'seller'
                    ? selectedApp.storeName
                    : selectedApp.name
                }
                className={`w-16 h-16 object-cover border border-brand-border bg-brand-cream shrink-0 ${
                  selectedApp.appType === 'seller' ? 'rounded-xl' : 'rounded-full'
                }`}
              />
              <div>
                <h4 className="text-base font-extrabold text-brand-dark">
                  {selectedApp.appType === 'seller'
                    ? selectedApp.storeName
                    : selectedApp.name}
                </h4>
                <p className="text-xs text-brand-muted">
                  {selectedApp.appType === 'seller'
                    ? `${selectedApp.ownerName} • ${selectedApp.specialty}`
                    : `${selectedApp.vehicleType} • ${selectedApp.city}`}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">الاسم الكامل</span>
                <strong className="text-brand-dark">
                  {selectedApp.appType === 'seller'
                    ? selectedApp.ownerName
                    : selectedApp.name}
                </strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">البريد الإلكتروني</span>
                <strong dir="ltr" className="text-brand-dark block text-right">
                  {selectedApp.email}
                </strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">رقم الهاتف</span>
                <strong dir="ltr" className="text-brand-dark block text-right">
                  {selectedApp.phone || '—'}
                </strong>
              </div>
              <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block">المدينة / المنطقة</span>
                <strong className="text-brand-dark">{selectedApp.city}</strong>
              </div>
              {selectedApp.appType === 'seller' ? (
                <>
                  <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                    <span className="text-xs text-brand-muted block">اسم الورشة</span>
                    <strong className="text-brand-dark">{selectedApp.storeName}</strong>
                  </div>
                  <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                    <span className="text-xs text-brand-muted block">التخصص الحرفي</span>
                    <strong className="text-brand-dark">{selectedApp.specialty}</strong>
                  </div>
                </>
              ) : (
                <>
                  <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                    <span className="text-xs text-brand-muted block">وسيلة التوصيل</span>
                    <strong className="text-brand-dark">{selectedApp.vehicleType}</strong>
                  </div>
                  <div className="p-3 rounded-md bg-brand-cream/70 border border-brand-border">
                    <span className="text-xs text-brand-muted block">الرقم القومي</span>
                    <strong dir="ltr" className="text-brand-dark block text-right">
                      {selectedApp.nationalId || '—'}
                    </strong>
                  </div>
                </>
              )}
            </div>

            {selectedApp.description && (
              <div className="p-4 rounded-md bg-brand-cream/70 border border-brand-border">
                <span className="text-xs text-brand-muted block mb-1">
                  وصف الورشة والحرفة
                </span>
                <p className="text-brand-dark leading-relaxed">
                  {selectedApp.description}
                </p>
              </div>
            )}

            <div className="space-y-2">
              <span className="text-xs font-bold text-brand-muted block">
                {selectedApp.appType === 'seller'
                  ? 'صور نماذج الأعمال والمنتجات'
                  : 'المستندات وصور المركبة'}
              </span>
              {selectedApp.appType === 'seller' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {(selectedApp.sampleImages || [selectedApp.logo])
                    .filter(Boolean)
                    .map((img, i) => (
                      <img
                        key={i}
                        src={img}
                        alt={`نموذج عمل ${i + 1}`}
                        className="w-full h-24 rounded-lg object-cover border border-brand-border bg-brand-cream"
                      />
                    ))}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedApp.nationalIdImage && (
                    <div className="p-2 rounded-lg border border-brand-border bg-brand-cream/40 space-y-1.5">
                      <img
                        src={selectedApp.nationalIdImage}
                        alt="صورة البطاقة الشخصية"
                        className="w-full h-28 rounded-md object-cover"
                      />
                      <span className="text-xs font-bold text-brand-dark block">
                        صورة البطاقة الشخصية
                      </span>
                    </div>
                  )}
                  {selectedApp.vehicleImage && (
                    <div className="p-2 rounded-lg border border-brand-border bg-brand-cream/40 space-y-1.5">
                      <img
                        src={selectedApp.vehicleImage}
                        alt="صورة المركبة"
                        className="w-full h-28 rounded-md object-cover"
                      />
                      <span className="text-xs font-bold text-brand-dark block">
                        صورة وسيلة التوصيل
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-brand-border">
              <Button
                variant="secondary"
                size="md"
                onClick={() => handleDecision(selectedApp, 'blocked')}
                className="text-brand-danger border-brand-danger/40"
              >
                <XCircle className="w-4 h-4" />
                <span>رفض الطلب</span>
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => handleDecision(selectedApp, 'approved')}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>موافقة وتفعيل الحساب</span>
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AdminApplications;
