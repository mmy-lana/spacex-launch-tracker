import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'failure' | 'upcoming' | 'neutral' | 'accent';
  pulse?: boolean;
}

const variantStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  success: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/80 shadow-sm shadow-emerald-950/50',
  failure: 'bg-rose-950/60 text-rose-300 border-rose-800/80 shadow-sm shadow-rose-950/50',
  upcoming: 'bg-amber-950/60 text-amber-300 border-amber-800/80 shadow-sm shadow-amber-950/50',
  neutral: 'bg-slate-900/80 text-slate-300 border-slate-800',
  accent: 'bg-cyan-950/60 text-cyan-300 border-cyan-800/80 shadow-sm shadow-cyan-950/50',
};

const pulseStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  success: 'bg-emerald-400',
  failure: 'bg-rose-400',
  upcoming: 'bg-amber-400',
  neutral: 'bg-slate-400',
  accent: 'bg-cyan-400',
};

/**
 * Status indicator badge with high contrast, glowing borders, and live ping animation support.
 */
export const Badge = React.forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = 'neutral', pulse = false, children, ...props }, ref) => {
    return (
      <span
        ref={ref}
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono tracking-widest uppercase font-medium border backdrop-blur-sm select-none',
          variantStyles[variant],
          className
        )}
        {...props}
      >
        {pulse && (
          <span className="relative flex h-2 w-2">
            <span
              className={cn(
                'animate-ping absolute inline-flex h-full w-full rounded-full opacity-75',
                pulseStyles[variant]
              )}
            />
            <span
              className={cn('relative inline-flex rounded-full h-2 w-2', pulseStyles[variant])}
            />
          </span>
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';