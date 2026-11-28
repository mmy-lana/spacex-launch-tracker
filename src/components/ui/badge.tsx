import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'success' | 'failure' | 'upcoming' | 'neutral' | 'accent';
  pulse?: boolean;
}

const variantStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  success: 'bg-go-950/60 text-go-300 border-go-800/80 shadow-sm shadow-go-950/50',
  failure: 'bg-abort-950/60 text-abort-300 border-abort-800/80 shadow-sm shadow-abort-950/50',
  upcoming: 'bg-dusk-950/60 text-dusk-300 border-dusk-800/80 shadow-sm shadow-dusk-950/50',
  neutral: 'bg-graphite-900/80 text-graphite-200 border-graphite-800',
  accent: 'bg-plume-950/60 text-plume-300 border-plume-800/80 shadow-sm shadow-plume-950/50',
};

const pulseStyles: Record<NonNullable<BadgeProps['variant']>, string> = {
  success: 'bg-go-400',
  failure: 'bg-abort-400',
  upcoming: 'bg-dusk-400',
  neutral: 'bg-graphite-300',
  accent: 'bg-plume-400',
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