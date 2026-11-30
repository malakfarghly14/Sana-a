import { useLocation } from 'react-router-dom';

/**
 * Wraps page content with a smooth enter animation.
 * Key on pathname so React unmounts/remounts on route changes,
 * triggering the CSS animation fresh each time.
 */
export function PageTransition({ children }) {
  const { pathname } = useLocation();

  return (
    <div
      key={pathname}
      className="animate-page-enter"
      style={{ willChange: 'opacity, transform' }}
    >
      {children}
    </div>
  );
}

export default PageTransition;
