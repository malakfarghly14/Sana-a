import { useLocation } from 'react-router-dom';

export function PageTransition({ children }) {
  const { pathname } = useLocation();

  return (
    <div key={pathname} className="animate-page-enter">
      {children}
    </div>
  );
}

export default PageTransition;
