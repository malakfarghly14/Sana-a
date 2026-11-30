import { Skeleton, ProductCardSkeleton } from './Skeleton.jsx';

/**
 * Full-page or inline skeleton shown while lazy page chunks load (Suspense fallback).
 */
export function PageFallback({ inline = false }) {
  return (
    <div className={inline ? 'w-full animate-page-fade' : 'min-h-screen bg-brand-cream animate-page-fade'}>
      {/* Animated top bar */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 9999,
          height: '3px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'linear-gradient(90deg, #B76545, #E2B89B)',
            boxShadow: '0 0 8px rgba(183,101,69,0.6)',
            animation: 'loadingBarSweep 1.4s cubic-bezier(0.4,0,0.6,1) infinite',
          }}
        />
      </div>

      {/* Fake header bar only when outside a layout */}
      {!inline && (
        <div className="h-16 bg-brand-surface border-b border-brand-border flex items-center px-6 gap-4">
          <Skeleton className="h-7 w-24" />
          <div className="flex-1" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-20" />
        </div>
      )}

      {/* Page content skeleton */}
      <div className="container-app py-10 space-y-10">
        <div className="space-y-3">
          <Skeleton className="h-3.5 w-20" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-3.5 w-48" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default PageFallback;
