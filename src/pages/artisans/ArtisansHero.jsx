import { ArrowDown } from 'lucide-react';
import artisansHeroImage from '../../assets/images/artisans-hero.jpg';
import { ar } from '../../content/ar.js';
import { Button } from '../../components/ui/Button.jsx';

export function ArtisansHero() {
  const copy = ar.artisans.hero;

  return (
    <section className="relative overflow-hidden bg-brand-dark py-20 sm:py-28">
      <img
        src={artisansHeroImage}
        alt={copy.eyebrow}
        className="absolute inset-0 w-full h-full object-cover opacity-45"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to left, rgba(53, 40, 32, 0.92) 0%, rgba(53, 40, 32, 0.78) 52%, rgba(53, 40, 32, 0.45) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="container-app relative z-10 max-w-3xl mr-0 ml-auto text-right">
        <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-brand-accent mb-4">
          <span className="w-8 h-0.5 bg-brand-accent rounded-pill" />
          <span>{copy.eyebrow}</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-extrabold leading-tight mb-5">
          <span className="block text-brand-textLight">{copy.titleLine1}</span>
          <span className="block text-brand-accent mt-1">{copy.titleLine2}</span>
        </h1>

        <p className="text-base sm:text-lg text-brand-textLight leading-relaxed mb-8 max-w-2xl">
          {copy.subtitle}
        </p>

        <div className="flex flex-wrap items-center gap-3.5">
          <a href="#join-form">
            <Button variant="primary" size="lg">
              <span>{copy.primaryCta}</span>
              <ArrowDown className="w-4 h-4" />
            </Button>
          </a>
          <a href="#why-join">
            <Button variant="outlineLight" size="lg">
              <span>{copy.secondaryCta}</span>
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}

export default ArtisansHero;
