import { cn } from '../../utils/cn.js';

export function Skeleton({ className = '' }) {
  return (
    <div
      className={cn('skeleton-shimmer rounded-md', className)}
      aria-hidden="true"
    />
  );
}

export function ProductCardSkeleton() {
  return (
    <div
      className="rounded-lg overflow-hidden bg-brand-surface border border-brand-border/60 shadow-sm"
      aria-hidden="true"
    >
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="p-4 space-y-3">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-4/5" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-9 w-24 rounded-pill" />
        </div>
      </div>
    </div>
  );
}

export function ArtisanCardSkeleton() {
  return (
    <div
      className="rounded-lg overflow-hidden bg-brand-surface border border-brand-border/60 shadow-sm"
      aria-hidden="true"
    >
      <Skeleton className="h-40 w-full rounded-none" />
      <div className="p-5 space-y-3">
        <div className="flex items-center gap-3">
          <Skeleton className="w-12 h-12 rounded-pill shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <div className="flex items-center justify-between pt-2">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-8 w-28 rounded-pill" />
        </div>
      </div>
    </div>
  );
}

export default Skeleton;
