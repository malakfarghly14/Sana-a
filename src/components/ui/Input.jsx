import { forwardRef } from 'react';
import { cn } from '../../utils/cn.js';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    shape = 'rounded',
    className = '',
    leftIcon = null,
    rightIcon = null,
    id,
    ...props
  },
  ref
) {
  const shapeClass = shape === 'pill' ? 'rounded-pill' : 'rounded-md';

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-bold text-brand-dark mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center w-full">
        {rightIcon && (
          <span className="absolute right-3.5 text-brand-muted pointer-events-none flex items-center">
            {rightIcon}
          </span>
        )}
        <input
          id={id}
          ref={ref}
          className={cn(
            'w-full bg-brand-surface border px-4 py-2.5 text-sm text-brand-text placeholder:text-brand-muted transition-colors focus:outline-none',
            shapeClass,
            error
              ? 'border-brand-danger focus:border-brand-danger'
              : 'border-brand-border focus:border-brand-primary',
            rightIcon ? 'pr-10' : '',
            leftIcon ? 'pl-10' : '',
            className
          )}
          {...props}
        />
        {leftIcon && (
          <span className="absolute left-3.5 text-brand-muted flex items-center">
            {leftIcon}
          </span>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-xs font-medium text-brand-danger">{error}</p>
      )}
    </div>
  );
});

export default Input;
