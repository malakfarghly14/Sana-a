import { Users, LayoutDashboard, Truck, Wallet } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';

const ICON_MAP = {
  users: Users,
  layoutDashboard: LayoutDashboard,
  truck: Truck,
  wallet: Wallet,
};

export function WhyJoin() {
  const copy = ar.artisans.whyJoin;

  return (
    <section id="why-join" className="py-14 sm:py-20 bg-brand-surface">
      <div className="container-app">
        <SectionHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {copy.items.map((item) => {
            const Icon = ICON_MAP[item.icon] || Users;
            return (
              <Card key={item.id} className="p-6 bg-brand-cream/60">
                <div className="w-12 h-12 rounded-lg bg-brand-accentSoft text-brand-primary flex items-center justify-center mb-4">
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

export default WhyJoin;
