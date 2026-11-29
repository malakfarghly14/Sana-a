import { ar } from '../../content/ar.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';

export function HowItWorks() {
  const copy = ar.artisans.howItWorks;

  return (
    <section id="how-it-works" className="py-14 sm:py-20 bg-brand-cream">
      <div className="container-app">
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {copy.steps.map((step) => (
            <Card key={step.number} className="p-6">
              <span className="inline-flex items-center justify-center w-11 h-11 rounded-pill bg-brand-primary text-brand-textLight text-sm font-extrabold mb-4">
                {step.number}
              </span>
              <h3 className="text-lg font-extrabold text-brand-dark mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-brand-textSecondary leading-relaxed">
                {step.description}
              </p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HowItWorks;
