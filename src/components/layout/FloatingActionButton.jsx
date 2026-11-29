import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutGrid, X, ArrowLeft } from 'lucide-react';
import { quickCategoryLinks } from '../../config/navigation.js';
import { ar } from '../../content/ar.js';

export function FloatingActionButton() {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed left-6 bottom-6 z-40 flex flex-col items-start">
      {open && (
        <div
          className="mb-3 w-56 rounded-xl bg-brand-surface border border-brand-border shadow-lg p-3"
          role="menu"
          aria-label={ar.floatingMenu.title}
        >
          <p className="text-xs font-bold text-brand-muted px-2 pb-2 border-b border-brand-border mb-1.5">
            {ar.floatingMenu.title}
          </p>
          <ul className="space-y-1">
            {quickCategoryLinks.map((item) => (
              <li key={item.id}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between px-2.5 py-2 rounded-md text-sm font-semibold text-brand-dark hover:bg-brand-cream hover:text-brand-primary transition-colors"
                >
                  <span>{item.label}</span>
                  <ArrowLeft className="w-3.5 h-3.5 text-brand-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="relative flex items-center justify-center">
        {/* Subtle outlined circle behind/below the FAB */}
        <span
          className="absolute -inset-2 rounded-pill border border-brand-primary/35 pointer-events-none"
          aria-hidden="true"
        />
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-label={ar.floatingMenu.buttonLabel}
          aria-expanded={open}
          className="relative w-14 h-14 rounded-pill bg-brand-primary hover:bg-brand-primaryHover text-brand-textLight shadow-floating flex items-center justify-center transition-transform duration-200 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 cursor-pointer"
        >
          {open ? (
            <X className="w-6 h-6" />
          ) : (
            <LayoutGrid className="w-6 h-6" />
          )}
        </button>
      </div>
    </div>
  );
}

export default FloatingActionButton;
