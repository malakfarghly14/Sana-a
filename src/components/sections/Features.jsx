import { Sparkles, HeartHandshake, Truck, ShieldCheck } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../ui/SectionHeading.jsx';
import { Card } from '../ui/Card.jsx';

const ICON_MAP = {
  sparkles: Sparkles,
  heartHandshake: HeartHandshake,
  truck: Truck,
  shieldCheck: ShieldCheck,
};

export function Features() {
  return (
    <section className="py-12 sm:py-16 bg-brand-surface">
      <div className="container-app">
        <SectionHeading
          eyebrow={ar.features.eyebrow}
          title={ar.features.title}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ar.features.items.map((item) => {
            const Icon = ICON_MAP[item.icon] || Sparkles;
            return (
              <Card key={item.id} className="p-6 bg-brand-cream/60">
                <div className="w-12 h-12 rounded-md bg-brand-accentSoft text-brand-primary flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-extrabold text-brand-dark mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-brand-muted leading-relaxed">
                  {item.description}
                </p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default Features;
