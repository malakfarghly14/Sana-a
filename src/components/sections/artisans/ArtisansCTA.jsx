import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { routes } from '../../../config/routes.js';
import { useAuthStore } from '../../../store/authStore.js';
import { Button } from '../../ui/Button.jsx';

export function ArtisansCTA() {
  const { isAuthenticated, user } = useAuthStore();

  if (isAuthenticated && user?.role === 'customer') {
    return null;
  }

  return (
    <div className="mt-14 rounded-xl bg-brand-dark text-brand-textLight p-8 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div className="max-w-xl">
        <span className="text-xs font-bold text-brand-accent block mb-2">
          {ar.pages.artisans.ctaEyebrow}
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold mb-2">
          {ar.pages.artisans.ctaTitle}
        </h2>
        <p className="text-sm text-brand-cream/80">
          {ar.pages.artisans.ctaSubtitle}
        </p>
      </div>

      <Link to={routes.ARTISANS} className="shrink-0">
        <Button variant="primary" size="lg">
          <span>{ar.pages.artisans.ctaButton}</span>
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </Link>
    </div>
  );
}

export default ArtisansCTA;
