import * as React from 'react';
import { cn, padZero } from '@/lib/utils';

export interface CountdownTimerProps extends React.HTMLAttributes<HTMLDivElement> {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label?: string;
  isLive?: boolean;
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
    container: 'px-4 py-4 min-w-[6.5rem]',
    number: 'text-4xl md:text-6xl font-black',
    label: 'text-xs md:text-sm tracking-widest',
  },
};

const TimeUnit: React.FC<TimeUnitProps> = ({ value, label, size }) => {
  const config = sizeConfig[size];
  return (
    <div className="flex flex-col items-center">
      <div
        className={cn(
          'flex items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-white font-mono shadow-inner shadow-black/80 backdrop-blur-md',
          config.container
        )}
      >
        <span className={cn('tracking-tighter tabular-nums', config.number)}>
          {padZero(Math.max(0, value))}
        </span>
      </div>
      <span className={cn('mt-2 uppercase font-mono font-medium text-slate-400', config.label)}>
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
    <span className={cn('font-mono font-bold text-slate-600 animate-pulse select-none', sizes[size])}>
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
      size = 'md',
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn('flex flex-col items-center justify-center space-y-4 select-none', className)}
        {...props}
      >
        {label && (
          <div className="flex items-center gap-2">
            <span className="h-px w-6 bg-slate-800" />
            <span className="text-xs font-mono font-semibold tracking-widest text-slate-400 uppercase">
              {isLive ? '🚀 LAUNCH IN PROGRESS' : label}
            </span>
            <span className="h-px w-6 bg-slate-800" />
          </div>
        )}

        <div className="flex items-center space-x-2 md:space-x-4">
          <TimeUnit value={days} label="Days" size={size} />
          <Separator size={size} />
          <TimeUnit value={hours} label="Hours" size={size} />
          <Separator size={size} />
          <TimeUnit value={minutes} label="Mins" size={size} />
          <Separator size={size} />
          <TimeUnit value={seconds} label="Secs" size={size} />
        </div>
      </div>
    );
  }
);

CountdownTimer.displayName = 'CountdownTimer';