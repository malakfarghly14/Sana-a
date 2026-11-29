import { useEffect, useRef, useState } from 'react';
import { cn } from '../../utils/cn.js';

const VARIANT_CLASSES = {
  up: '',
  rtl: 'reveal-rtl',
  scale: 'reveal-scale',
};

export function Reveal({
  children,
  delay = 0,
  variant = 'up',
  className = '',
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;

    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={cn(
        'reveal-base',
        VARIANT_CLASSES[variant],
        visible && 'reveal-visible',
        className
      )}
    >
      {children}
    </div>
  );
}

export default Reveal;
