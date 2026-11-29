import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ar } from '../../../content/ar.js';
import { routes } from '../../../config/routes.js';
import { Button } from '../../ui/Button.jsx';

export function HeroActions() {
  return (
    <div className="flex flex-wrap items-center gap-3.5">
      <Link to={routes.PRODUCTS}>
        <Button variant="primary" size="lg">
          <span>{ar.hero.primaryCta}</span>
          <ArrowLeft className="w-4 h-4" />
        </Button>
      </Link>

      <a href="#sellers">
        <Button variant="outlineLight" size="lg">
          <span>{ar.hero.secondaryCta}</span>
        </Button>
      </a>
    </div>
  );
}

export default HeroActions;
