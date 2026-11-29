import { Link } from 'react-router-dom';
import { Button } from './Button.jsx';

export function EmptyState({ icon: Icon, title, subtitle, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-16 px-4 rounded-xl bg-brand-cream border border-brand-border">
      {Icon && (
        <div className="w-14 h-14 rounded-pill bg-brand-accentSoft text-brand-primary flex items-center justify-center mb-4">
          <Icon className="w-7 h-7" />
        </div>
      )}
      <h2 className="text-xl font-bold text-brand-dark mb-2">{title}</h2>
      {subtitle && (
        <p className="text-sm text-brand-muted max-w-md mb-6">{subtitle}</p>
      )}
      {actionLabel && actionTo && (
        <Link to={actionTo}>
          <Button variant="primary" size="md">
            {actionLabel}
          </Button>
        </Link>
      )}
    </div>
  );
}

export default EmptyState;
