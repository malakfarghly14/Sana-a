import { User, Mail, Phone, MapPin, Navigation, LogOut } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { Card } from '../../ui/Card.jsx';
import { Button } from '../../ui/Button.jsx';

export function ProfileInfoCard({ user, onLogout }) {
  if (!user) return null;

  const fields = [
    {
      id: 'name',
      icon: User,
      label: ar.pages.orders.profile.nameLabel,
      value: user.name,
    },
    {
      id: 'email',
      icon: Mail,
      label: ar.pages.orders.profile.emailLabel,
      value: user.email,
      dir: 'ltr',
    },
    {
      id: 'phone',
      icon: Phone,
      label: ar.pages.orders.profile.phoneLabel,
      value: user.phone,
      dir: 'ltr',
    },
    {
      id: 'governorate',
      icon: Navigation,
      label: ar.pages.orders.profile.governorateLabel,
      value: user.governorate || '—',
    },
    {
      id: 'address',
      icon: MapPin,
      label: ar.pages.orders.profile.addressLabel,
      value: user.address || '—',
    },
  ];

  return (
    <Card className="p-6 mb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 mb-5 border-b border-brand-border">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-brand-dark">
              {ar.pages.orders.profile.title}
            </h2>
            <p className="text-xs text-brand-muted">{user.email}</p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={onLogout}
          className="text-xs text-brand-danger border-brand-border hover:border-brand-danger"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>{ar.pages.orders.profile.logoutButton}</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {fields.map((field) => {
          const Icon = field.icon;
          return (
            <div
              key={field.id}
              className="rounded-md bg-brand-cream/70 border border-brand-border/70 p-3.5"
            >
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-brand-muted mb-1">
                <Icon className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                <span>{field.label}</span>
              </div>
              <p
                dir={field.dir || 'rtl'}
                className="text-sm font-extrabold text-brand-dark truncate text-right"
              >
                {field.value}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export default ProfileInfoCard;
