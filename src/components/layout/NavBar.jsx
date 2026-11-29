import { NavLink } from 'react-router-dom';
import { mainNavLinks } from '../../config/navigation.js';
import { ar } from '../../content/ar.js';
import { cn } from '../../utils/cn.js';

export function NavBar() {
  return (
    <nav
      aria-label={ar.nav.ariaLabel}
      className="hidden md:block bg-brand-surface border-b border-brand-border"
    >
      <div className="container-app h-12 flex items-center justify-center gap-7">
        {mainNavLinks.map((link) => (
          <NavLink
            key={link.id}
            to={link.to}
            end={Boolean(link.end)}
            className={({ isActive }) =>
              cn(
                'relative h-full inline-flex items-center text-sm font-semibold transition-colors duration-200',
                isActive
                  ? 'text-brand-primary'
                  : 'text-brand-textSecondary hover:text-brand-primary'
              )
            }
          >
            {({ isActive }) => (
              <>
                <span>{link.label}</span>
                <span
                  className={cn(
                    'absolute bottom-0 inset-x-0 h-0.5 rounded-pill transition-transform duration-200 origin-center',
                    isActive
                      ? 'bg-brand-primary scale-x-100'
                      : 'bg-brand-primary scale-x-0 group-hover:scale-x-100'
                  )}
                />
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

export default NavBar;
