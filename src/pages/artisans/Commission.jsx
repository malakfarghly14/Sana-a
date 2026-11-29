import { CheckCircle2 } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { site } from '../../config/site.js';
import { formatNumber } from '../../utils/formatPrice.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';

export function Commission() {
  const copy = ar.artisans.commission;

  const metrics = [
    {
      id: 'rate',
      value: `${formatNumber(site.commissionRate)}٪`,
      label: copy.rateLabel,
    },
    {
      id: 'setup',
      value: site.setupFee === 0 ? copy.setupFree : formatNumber(site.setupFee),
      label: copy.setupLabel,
    },
    {
      id: 'payout',
      value: `${formatNumber(site.payoutCycleDays)} ${copy.payoutDaysUnit}`,
      label: copy.payoutLabel,
    },
  ];

  return (
    <section id="commission" className="py-14 sm:py-20 bg-brand-surface">
      <div className="container-app">
        <SectionHeading
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {metrics.map((metric) => (
            <Card key={metric.id} className="p-6 text-center bg-brand-cream/70">
              <p className="text-3xl sm:text-4xl font-extrabold text-brand-primary mb-2">
                {metric.value}
              </p>
              <p className="text-sm font-bold text-brand-dark">{metric.label}</p>
            </Card>
          ))}
        </div>

        <Card className="p-6 bg-brand-sage text-brand-textLight">
          <ul className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {copy.highlights.map((text) => (
              <li key={text} className="flex items-center gap-2.5 text-sm font-bold">
                <CheckCircle2 className="w-4 h-4 text-brand-cream shrink-0" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </section>
  );
}

export default Commission;
