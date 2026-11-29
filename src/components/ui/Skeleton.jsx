import { cn } from '../../utils/cn.js';

export function Skeleton({ className = '' }) {
  return (
    <div
      className={cn(
        'animate-pulse rounded-md bg-brand-creamDark/80',
        className
      )}
      aria-hidden="true"
    />
  );
}

export default Skeleton;
