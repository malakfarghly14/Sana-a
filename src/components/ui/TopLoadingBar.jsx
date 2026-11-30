import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Smooth top progress bar that animates on every route change.
 * Uses brand colors via Tailwind classes.
 */
export function TopLoadingBar() {
  const barRef = useRef(null);
  const timerRefs = useRef([]);
  const location = useLocation();

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return undefined;

    // Clear previous timers
    timerRefs.current.forEach(clearTimeout);
    timerRefs.current = [];

    // Reset instantly
    bar.style.transition = 'none';
    bar.style.width = '0%';
    bar.style.opacity = '1';

    // Start the bar after a microtask so the reset paints first
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        bar.style.transition = 'width 400ms cubic-bezier(0.16,1,0.3,1)';
        bar.style.width = '65%';

        timerRefs.current.push(
          setTimeout(() => {
            bar.style.width = '90%';
          }, 420)
        );

        timerRefs.current.push(
          setTimeout(() => {
            bar.style.transition = 'width 180ms ease-out';
            bar.style.width = '100%';
            timerRefs.current.push(
              setTimeout(() => {
                bar.style.transition = 'opacity 250ms ease 50ms';
                bar.style.opacity = '0';
              }, 190)
            );
          }, 700)
        );
      });
    });

    return () => {
      cancelAnimationFrame(raf);
      timerRefs.current.forEach(clearTimeout);
    };
  }, [location.pathname]);

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        height: '3px',
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      <div
        ref={barRef}
        style={{
          height: '100%',
          width: '0%',
          opacity: 0,
          borderRadius: '0 3px 3px 0',
          // Uses brand primary + accent as gradient
          background: 'linear-gradient(90deg, #B76545 0%, #E2B89B 100%)',
          boxShadow: '0 0 8px rgba(183,101,69,0.6)',
        }}
      />
    </div>
  );
}

export default TopLoadingBar;
