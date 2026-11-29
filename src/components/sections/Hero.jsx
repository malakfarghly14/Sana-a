import heroImage from '../../assets/images/hero.jpg';
import { ar } from '../../content/ar.js';
import { HeroActions } from './hero/HeroActions.jsx';
import { HeroCraftSeal } from './hero/HeroCraftSeal.jsx';

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-brand-dark min-h-[520px] lg:min-h-[600px] flex items-center">
      <img
        src={heroImage}
        alt={ar.hero.imageAlt}
        className="absolute inset-0 w-full h-full object-cover object-center animate-hero-zoom"
      />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to left, rgba(53, 40, 32, 0.94) 0%, rgba(53, 40, 32, 0.78) 50%, rgba(53, 40, 32, 0.35) 100%)',
        }}
        aria-hidden="true"
      />

      <div className="container-app relative z-10 py-16 sm:py-24 flex items-end justify-between gap-8">
        <div className="max-w-xl text-right">
          <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-brand-accent mb-4">
            <span className="w-8 h-0.5 bg-brand-accent rounded-pill animate-line-expand" />
            <span className="animate-text-rtl">{ar.hero.eyebrow}</span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight mb-5">
            <span className="block text-brand-textLight animate-text-up delay-150">
              {ar.hero.titleLine1}
            </span>
            <span className="block text-brand-accent mt-1 animate-text-up delay-300">
              {ar.hero.titleLine2}
            </span>
          </h1>

          <p className="text-base sm:text-lg text-brand-textLight leading-relaxed mb-8 max-w-lg drop-shadow-sm animate-text-up delay-400">
            {ar.hero.subtitle}
          </p>

          <div className="animate-text-up delay-500">
            <HeroActions />
          </div>
        </div>

        <div className="animate-float-gentle">
          <HeroCraftSeal />
        </div>
      </div>
    </section>
  );
}

export default Hero;
