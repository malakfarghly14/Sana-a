import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { cn } from '../../utils/cn.js';
import { SectionHeading } from '../../components/ui/SectionHeading.jsx';
import { Card } from '../../components/ui/Card.jsx';

export function FAQ() {
  const [openId, setOpenId] = useState(ar.artisans.faq.items[0]?.id || null);
  const copy = ar.artisans.faq;

  return (
    <section id="faq" className="py-14 sm:py-20 bg-brand-surface">
      <div className="container-app max-w-3xl">
        <SectionHeading eyebrow={copy.eyebrow} title={copy.title} />

        <div className="space-y-3">
          {copy.items.map((item) => {
            const isOpen = openId === item.id;
            return (
              <Card key={item.id} className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-right cursor-pointer"
                >
                  <span className="text-sm sm:text-base font-extrabold text-brand-dark">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 text-brand-primary shrink-0 transition-transform duration-200',
                      isOpen && 'rotate-180'
                    )}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-brand-textSecondary leading-relaxed border-t border-brand-border/60 pt-3">
                    {item.answer}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FAQ;
