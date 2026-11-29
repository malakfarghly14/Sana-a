import { Link } from 'react-router-dom';
import { CheckCircle2, Heart, X } from 'lucide-react';
import { useToastStore } from '../../store/toastStore.js';

export function ToastViewport() {
  const { toasts, dismissToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 left-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto animate-toast-in flex items-center justify-between gap-3 rounded-xl bg-brand-dark text-brand-textLight px-4 py-3 shadow-xl border border-brand-darkSoft"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {toast.variant === 'heart' ? (
              <Heart className="w-4 h-4 text-brand-accent fill-current shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="text-xs sm:text-sm font-bold truncate">
              {toast.title}
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {toast.actionLabel && toast.actionTo && (
              <Link
                to={toast.actionTo}
                onClick={() => dismissToast(toast.id)}
                className="text-xs font-extrabold text-brand-accent hover:underline whitespace-nowrap"
              >
                {toast.actionLabel}
              </Link>
            )}
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="إغلاق"
              className="text-brand-textLight/60 hover:text-brand-textLight cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ToastViewport;
