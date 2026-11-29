import { Check, ShieldCheck, ShoppingCart, Heart } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { Reveal } from '../ui/Reveal.jsx';

const ICON_MAP = {
  check: Check,
  shieldCheck: ShieldCheck,
  shoppingCart: ShoppingCart,
  heart: Heart,
};

export function FeaturesStrip() {
  return (
    <section className="bg-brand-surface border-b border-brand-border">
      <div className="container-app py-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {ar.featuresStrip.items.map((item, idx) => {
            const Icon = ICON_MAP[item.icon] || Check;
            return (
              <Reveal key={item.id} delay={idx * 80}>
                <div className="group flex items-center justify-center lg:justify-start gap-3 p-2 rounded-xl hover:bg-brand-cream/70 transition-all duration-300 hover:-translate-y-0.5">
                  <div className="w-10 h-10 rounded-pill bg-brand-cream text-brand-primary flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-brand-primary group-hover:text-brand-textLight">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-extrabold text-brand-dark leading-tight group-hover:text-brand-primary transition-colors">
                      {item.title}
                    </p>
                    <p className="text-xs text-brand-muted mt-0.5">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FeaturesStrip;
