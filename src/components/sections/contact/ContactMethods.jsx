import { User, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { brand } from '../../../config/brand.js';
import { ar } from '../../../content/ar.js';
import { Card } from '../../ui/Card.jsx';

export function ContactMethods() {
  const methods = [
    {
      id: 'owner',
      icon: User,
      label: 'إدارة المنصة',
      value: brand.contact.ownerNameAr,
      dir: 'rtl',
    },
    {
      id: 'phone',
      icon: Phone,
      label: ar.pages.contact.phoneLabel,
      value: brand.contact.phone,
      dir: 'ltr',
    },
    {
      id: 'email',
      icon: Mail,
      label: ar.pages.contact.emailLabel,
      value: brand.contact.email,
      dir: 'ltr',
    },
    {
      id: 'location',
      icon: MapPin,
      label: ar.pages.contact.locationLabel,
      value: brand.contact.locationAr,
      dir: 'rtl',
    },
    {
      id: 'hours',
      icon: Clock,
      label: ar.pages.contact.hoursLabel,
      value: ar.pages.contact.hoursValue,
      dir: 'rtl',
    },
  ];

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-extrabold text-brand-dark mb-2">
        {ar.pages.contact.methodsTitle}
      </h2>

      {methods.map((item, idx) => {
        const Icon = item.icon;
        return (
          <Card
            key={item.id}
            hoverable
            className="p-4 flex items-center gap-4 animate-card-in"
            style={{ animationDelay: `${idx * 65}ms` }}
          >
            <div className="w-11 h-11 rounded-md bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div className="min-w-0 text-right">
              <p className="text-xs font-bold text-brand-muted mb-0.5">
                {item.label}
              </p>
              <p
                dir={item.dir}
                className="text-sm font-extrabold text-brand-dark truncate text-right"
              >
                {item.value}
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

export default ContactMethods;
