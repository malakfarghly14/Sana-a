import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { ar } from '../../content/ar.js';
import { cn } from '../../utils/cn.js';
import { IconButton } from './IconButton.jsx';

const SIZE_CLASSES = {
  md: 'max-w-lg',
  lg: 'max-w-2xl',
};

export function Modal({ isOpen, onClose, title, size = 'md', children }) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-dark/55 backdrop-blur-sm p-4 animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={cn(
          'w-full max-h-[90vh] overflow-y-auto rounded-xl bg-brand-surface border border-brand-border p-6 sm:p-7 shadow-xl animate-modal-panel',
          SIZE_CLASSES[size] || SIZE_CLASSES.md
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-brand-border">
          <h3 className="text-lg font-extrabold text-brand-dark">{title}</h3>
          <IconButton
            variant="ghost"
            size="sm"
            onClick={onClose}
            aria-label={ar.common.close}
          >
            <X className="w-4 h-4" />
          </IconButton>
        </div>
        {children}
      </div>
    </div>,
    document.body
  );
}

export default Modal;
