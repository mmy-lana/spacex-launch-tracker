import * as React from 'react';
import { cn, padZero } from '@/lib/utils';

export interface CountdownTimerProps extends React.HTMLAttributes<HTMLDivElement> {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label?: string;
  isLive?: boolean;
  /** UI-002: target is more than 2 h in the past — render a completed state. */
  isCompleted?: boolean;
  /** UI-002: no usable target date — render "TBD", never a zeroed grid. */
  isTbd?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

interface TimeUnitProps {
  value: number;
  label: string;
  size: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
  sm: {
    container: 'px-2 py-1.5 min-w-[3.5rem]',
    number: 'text-lg md:text-xl font-bold',
    label: 'text-[10px] tracking-wider',
  },
  md: {
    container: 'px-3 py-2.5 min-w-[5rem]',
    number: 'text-2xl md:text-4xl font-extrabold',
    label: 'text-xs tracking-widest',
  },
  lg: {
    // UI-004 (BATCH-03): shrink below ~430 px so all four units fit or wrap
    // inside the hero instead of being clipped by its overflow-hidden box.
    container: 'px-3 py-3 min-w-[4.5rem] sm:px-4 sm:py-4 sm:min-w-[6.5rem]',
    number: 'text-3xl sm:text-4xl md:text-6xl font-black',
    label: 'text-xs md:text-sm tracking-widest',
  },
};

const TimeUnit: React.FC<TimeUnitProps> = ({ value, label, size }) => {
  const config = sizeConfig[size];
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          'flex items-center justify-center rounded-lg border border-graphite-800 bg-graphite-900/90 text-white font-mono shadow-inner shadow-black/80 backdrop-blur-md',
          config.container
        )}
      >
        <span className={cn('tracking-tighter tabular-nums', config.number)}>
          {padZero(Math.max(0, value))}
        </span>
      </div>
      <span className={cn('mt-2 uppercase font-mono font-medium text-graphite-300', config.label)}>
        {label}
      </span>
    </div>
  );
};

const Separator: React.FC<{ size: 'sm' | 'md' | 'lg' }> = ({ size }) => {
  const sizes = {
    sm: 'text-base pt-1',
    md: 'text-2xl pt-2',
    lg: 'text-4xl pt-3',
  };

  return (
    <span
      aria-hidden="true"
      className={cn('hidden select-none font-mono font-bold text-graphite-400 sm:inline', sizes[size])}
    >
      :
    </span>
  );
};

/**
 * Highly readable presentational T-Minus space flight countdown grid.
 * Decoupled from internal timer logic to satisfy Single Responsibility.
 */
export const CountdownTimer = React.forwardRef<HTMLDivElement, CountdownTimerProps>(
  (
    {
      className,
      days = 0,
      hours = 0,
      minutes = 0,
      seconds = 0,
      label = 'T-MINUS COUNTDOWN',
      isLive = false,
      isCompleted = false,
      isTbd = false,
      size = 'md',
      ...props
    },
    ref
  ) => {
    // UI-002: "MISSION COMPLETE"/"TBD" replaces the grid entirely — a zeroed
    // T-minus grid with the "T-MINUS COUNTDOWN" label is a false affordance
    // for an expired or unconfirmed target.
    const statusText = isTbd ? 'TBD' : isCompleted ? 'MISSION COMPLETE' : null;

    return (
      <div
        ref={ref}
        className={cn('flex flex-col items-center justify-center space-y-4 select-none', className)}
        {...props}
      >
        {statusText ? (
          <div className="flex flex-col items-center gap-3 py-2" role="status">
            <div className="flex items-center gap-2">
              <span className="h-px w-6 bg-graphite-800" />
              <span className="text-sm font-mono font-semibold tracking-widest text-graphite-200 uppercase">
                {statusText}
              </span>
              <span className="h-px w-6 bg-graphite-800" />
            </div>
            <p className="text-xs font-mono tracking-wider text-graphite-300 uppercase">
              {isTbd
                ? 'Launch date to be determined'
                : 'This mission has flown — the countdown is over'}
            </p>
          </div>
        ) : (
          <>
            {label && (
              <div className="flex items-center gap-2">
                <span className="h-px w-6 bg-graphite-800" />
                <span className="text-xs font-mono font-semibold tracking-widest text-graphite-300 uppercase">
                  {isLive ? '🚀 LAUNCH IN PROGRESS' : label}
                </span>
                <span className="h-px w-6 bg-graphite-800" />
              </div>
            )}

            <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 md:gap-4">
              <TimeUnit value={days} label="Days" size={size} />
              <Separator size={size} />
              <TimeUnit value={hours} label="Hours" size={size} />
              <Separator size={size} />
              <TimeUnit value={minutes} label="Mins" size={size} />
              <Separator size={size} />
              <TimeUnit value={seconds} label="Secs" size={size} />
            </div>
          </>
        )}
      </div>
    );
  }
);

CountdownTimer.displayName = 'CountdownTimer';