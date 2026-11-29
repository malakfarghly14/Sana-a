import { Quote } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';

export function ArtisanStories() {
  const copy = ar.artisans.stories;

  return (
    <section className="py-14 sm:py-20 bg-brand-cream">
      <div className="container-app">
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {copy.items.map((story) => (
            <Card key={story.id} className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <Quote className="w-7 h-7 text-brand-primary/50 mb-3" />
                <p className="text-base font-bold text-brand-dark leading-relaxed mb-5">
                  "{story.quote}"
                </p>
              </div>
              <div className="pt-4 border-t border-brand-border">
                <p className="text-sm font-extrabold text-brand-dark">
                  {story.name}
                </p>
                <p className="text-xs text-brand-primary font-semibold mt-0.5">
                  {story.craft}
                </p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ArtisanStories;
