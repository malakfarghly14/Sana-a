import { MapPin } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { Card } from '../../ui/Card.jsx';
import { Input } from '../../ui/Input.jsx';

export function ShippingForm({ values, onChange }) {
  const copy = ar.pages.checkout;

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-brand-border">
        <span className="w-9 h-9 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
          <MapPin className="w-4 h-4" />
        </span>
        <h2 className="text-base font-extrabold text-brand-dark">
          {copy.shippingTitle}
        </h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="checkout-name"
            label={copy.fullNameLabel}
            placeholder={copy.fullNamePlaceholder}
            value={values.fullName}
            onChange={(e) => onChange('fullName', e.target.value)}
          />
          <Input
            id="checkout-phone"
            label={copy.phoneLabel}
            placeholder={copy.phonePlaceholder}
            value={values.phone}
            onChange={(e) => onChange('phone', e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="checkout-gov"
              className="block text-xs font-bold text-brand-dark mb-1.5"
            >
              {copy.governorateLabel}
            </label>
            <select
              id="checkout-gov"
              value={values.governorate}
              onChange={(e) => onChange('governorate', e.target.value)}
              className="w-full rounded-md bg-brand-surface border border-brand-border px-4 py-2.5 text-sm text-brand-text focus:outline-none focus:border-brand-primary"
            >
              {copy.governorates.map((gov) => (
                <option key={gov} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
          </div>

          <Input
            id="checkout-address"
            label={copy.addressLabel}
            placeholder={copy.addressPlaceholder}
            value={values.address}
            onChange={(e) => onChange('address', e.target.value)}
          />
        </div>

        <Input
          id="checkout-notes"
          label={copy.notesLabel}
          placeholder={copy.notesPlaceholder}
          value={values.notes}
          onChange={(e) => onChange('notes', e.target.value)}
        />
      </div>
    </Card>
  );
}

export default ShippingForm;
