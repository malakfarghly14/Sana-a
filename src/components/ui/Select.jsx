import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '../../utils/cn.js';

export function Select({
  value,
  onChange,
  options = [],
  placeholder = 'اختر...',
  className = '',
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className={cn('relative min-w-[175px]', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        className={cn(
          'w-full flex items-center justify-between gap-2 rounded-lg bg-brand-surface border px-3.5 py-2 text-xs font-bold text-brand-dark transition-colors cursor-pointer',
          open
            ? 'border-brand-primary ring-2 ring-brand-primary/15'
            : 'border-brand-border hover:border-brand-borderDark'
        )}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={cn(
            'w-3.5 h-3.5 text-brand-muted shrink-0 transition-transform duration-200',
            open && 'rotate-180 text-brand-primary'
          )}
        />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 z-40 rounded-lg bg-brand-surface border border-brand-border shadow-lg py-1.5"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <li key={option.value} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full px-3.5 py-2 text-xs font-bold flex items-center justify-between gap-2 text-right transition-colors cursor-pointer',
                    isSelected
                      ? 'bg-brand-accentSoft text-brand-primary'
                      : 'text-brand-dark hover:bg-brand-cream'
                  )}
                >
                  <span>{option.label}</span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default Select;
