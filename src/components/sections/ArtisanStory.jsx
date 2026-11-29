import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import workshopImg from '../../assets/images/hero.jpg';
import { ar } from '../../content/ar.js';
import { routes } from '../../config/routes.js';
import { Button } from '../ui/Button.jsx';
import { Reveal } from '../ui/Reveal.jsx';

export function ArtisanStory() {
  return (
    <section id="stories" className="py-14 sm:py-20 bg-brand-cream">
      <div className="container-app">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* First in DOM -> Right side in RTL: Organic rounded workshop photo + sage badge */}
          <Reveal variant="scale" className="lg:col-span-6 relative group">
            <div className="relative overflow-hidden rounded-2xl rounded-tr-[160px] aspect-[4/3] bg-brand-creamDark shadow-md">
              <img
                src={workshopImg}
                alt={ar.artisanStory.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>

            <div className="animate-float-gentle absolute bottom-6 -left-3 sm:-left-5 w-24 h-24 rounded-pill bg-brand-sage text-brand-textLight shadow-md flex flex-col items-center justify-center text-center border-4 border-brand-cream select-none">
              <span className="text-[11px] opacity-90 leading-tight">
                {ar.artisanStory.workshopBadgeLine1}
              </span>
              <span className="text-xs font-extrabold leading-tight mt-0.5">
                {ar.artisanStory.workshopBadgeLine2}
              </span>
            </div>
          </Reveal>

          {/* Second in DOM -> Left side in RTL: Story text + quote */}
          <Reveal variant="rtl" delay={120} className="lg:col-span-6 text-right">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-brand-primary mb-3">
              <span className="w-6 h-0.5 bg-brand-primary rounded-pill animate-line-expand" />
              <span>{ar.artisanStory.eyebrow}</span>
            </div>

            <h2 className="text-3xl sm:text-4xl font-extrabold text-brand-dark leading-tight mb-4">
              <span className="block">{ar.artisanStory.titleLine1}</span>
              <span className="block">{ar.artisanStory.titleLine2}</span>
            </h2>

            <p className="text-sm sm:text-base text-brand-textSecondary leading-relaxed mb-6">
              {ar.artisanStory.description}
            </p>

            <blockquote className="bg-brand-surface border border-brand-border border-r-4 border-r-brand-dark rounded-md p-5 mb-6 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md">
              <p className="text-sm font-bold text-brand-dark mb-1.5">
                {ar.artisanStory.quote}
              </p>
              <footer className="text-xs text-brand-muted">
                {ar.artisanStory.quoteAuthor}
              </footer>
            </blockquote>

            <div className="flex justify-end">
              <Link to={routes.PRODUCTS}>
                <Button variant="secondary" size="md">
                  <ArrowLeft className="w-4 h-4" />
                  <span>{ar.artisanStory.cta}</span>
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

export default ArtisanStory;
