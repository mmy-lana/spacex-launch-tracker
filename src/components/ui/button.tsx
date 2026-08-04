import * as React from 'react';
import { cn } from '@/lib/utils';
import { Spinner } from '@/components/ui/spinner';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
  isLoading?: boolean;
}

const variantStyles: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-white text-slate-950 hover:bg-slate-200 active:bg-slate-300 shadow-md shadow-white/5 border border-white',
  secondary:
    'bg-slate-900 text-slate-100 hover:bg-slate-800 active:bg-slate-800/80 border border-slate-800 hover:border-slate-700',
  outline:
    'bg-transparent text-slate-200 border border-slate-800 hover:border-slate-500 hover:text-white hover:bg-slate-900/50',
  ghost:
    'bg-transparent text-slate-300 hover:text-white hover:bg-slate-900/60 border border-transparent',
  danger:
    'bg-rose-950/40 text-rose-200 border border-rose-800/60 hover:bg-rose-900/50 hover:border-rose-600 hover:text-white',
};

const sizeStyles: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'h-8 px-3 text-xs tracking-wider uppercase font-medium rounded-md gap-1.5',
  md: 'h-10 px-4 text-sm tracking-wider uppercase font-medium rounded-lg gap-2',
  lg: 'h-12 px-6 text-base tracking-widest uppercase font-semibold rounded-lg gap-2.5',
  icon: 'h-10 w-10 p-0 rounded-lg justify-center',
};

/**
 * Enterprise-grade SOLID Button primitive supporting loading indicators,
 * keyboard accessibility focus rings, and high-contrast deep space styling.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-mono transition-all duration-200 ease-in-out',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950',
          'disabled:pointer-events-none disabled:opacity-40 select-none cursor-pointer',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {isLoading && (
          <Spinner
            size={size === 'lg' ? 'md' : 'sm'}
            variant={variant === 'primary' ? 'subtle' : 'white'}
          />
        )}
        <span className={cn('inline-flex items-center gap-2', isLoading && 'opacity-80')}>
          {children}
        </span>
      </button>
    );
  }
);

Button.displayName = 'Button';