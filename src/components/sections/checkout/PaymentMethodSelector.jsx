import { CreditCard, Banknote, Smartphone } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { cn } from '../../../utils/cn.js';
import { Card } from '../../ui/Card.jsx';
import { Badge } from '../../ui/Badge.jsx';
import { Input } from '../../ui/Input.jsx';

export function PaymentMethodSelector({
  method,
  onMethodChange,
  cardValues,
  onCardChange,
  walletPhone,
  onWalletPhoneChange,
}) {
  const copy = ar.pages.checkout;

  const options = [
    {
      id: 'cash_on_delivery',
      icon: Banknote,
      title: copy.methods.cod.title,
      subtitle: copy.methods.cod.subtitle,
      badge: copy.methods.cod.badge,
    },
    {
      id: 'card',
      icon: CreditCard,
      title: copy.methods.card.title,
      subtitle: copy.methods.card.subtitle,
    },
    {
      id: 'wallet',
      icon: Smartphone,
      title: copy.methods.wallet.title,
      subtitle: copy.methods.wallet.subtitle,
    },
  ];

  return (
    <Card className="p-6">
      <div className="flex items-center gap-2.5 pb-4 mb-5 border-b border-brand-border">
        <span className="w-9 h-9 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center shrink-0">
          <CreditCard className="w-4 h-4" />
        </span>
        <h2 className="text-base font-extrabold text-brand-dark">
          {copy.paymentTitle}
        </h2>
      </div>

      <div className="space-y-3">
        {options.map((opt) => {
          const Icon = opt.icon;
          const active = method === opt.id;
          return (
            <div
              key={opt.id}
              className={cn(
                'rounded-lg border p-4 transition-colors',
                active
                  ? 'border-brand-primary bg-brand-cream/60'
                  : 'border-brand-border bg-brand-surface hover:border-brand-borderDark'
              )}
            >
              <label className="flex items-start justify-between gap-3 cursor-pointer">
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={active}
                    onChange={() => onMethodChange(opt.id)}
                    className="mt-1 accent-brand-primary cursor-pointer"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-extrabold text-brand-dark">
                        {opt.title}
                      </span>
                      {opt.badge && <Badge variant="accent">{opt.badge}</Badge>}
                    </div>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {opt.subtitle}
                    </p>
                  </div>
                </div>
                <Icon className="w-5 h-5 text-brand-primary shrink-0" />
              </label>

              {active && opt.id === 'card' && (
                <div className="mt-4 pt-4 border-t border-brand-border space-y-3">
                  <Input
                    id="card-number"
                    label={copy.methods.card.cardNumberLabel}
                    placeholder="4xxx xxxx xxxx xxxx"
                    value={cardValues.number}
                    onChange={(e) => onCardChange('number', e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      id="card-expiry"
                      label={copy.methods.card.expiryLabel}
                      placeholder="MM/YY"
                      value={cardValues.expiry}
                      onChange={(e) => onCardChange('expiry', e.target.value)}
                    />
                    <Input
                      id="card-cvv"
                      label={copy.methods.card.cvvLabel}
                      placeholder="123"
                      value={cardValues.cvv}
                      onChange={(e) => onCardChange('cvv', e.target.value)}
                    />
                  </div>
                </div>
              )}

              {active && opt.id === 'wallet' && (
                <div className="mt-4 pt-4 border-t border-brand-border">
                  <Input
                    id="wallet-phone"
                    label={copy.methods.wallet.walletPhoneLabel}
                    placeholder="01xxxxxxxxx"
                    value={walletPhone}
                    onChange={(e) => onWalletPhoneChange(e.target.value)}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export default PaymentMethodSelector;
