'use client';

import { useState, useEffect, useCallback } from 'react';

export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isCompleted: boolean;
  /** No usable target date (missing or unparseable) — the grid must not fake a T-minus. */
  isTbd: boolean;
  isLive: boolean;
  formattedTime: string;
}

/**
 * Precision Hook for calculating real-time T-Minus countdown intervals.
 */
export function useCountdown(targetDateIso?: string | null): CountdownResult {
  const calculateTimeRemaining = useCallback(() => {
    const targetTime = targetDateIso ? new Date(targetDateIso).getTime() : NaN;

    // UI-002: no target (or an unparseable one) is "TBD" — never a zeroed
    // T-minus grid pretending to count down to something.
    if (Number.isNaN(targetTime)) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        isCompleted: false,
        isTbd: true,
        isLive: false,
      };
    }

    const now = new Date().getTime();
    const diff = targetTime - now;

    // Active launch window (within 2 hours after launch)
    if (diff <= 0 && diff >= -7200000) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        isCompleted: false,
        isTbd: false,
        isLive: true,
      };
    }

    // UI-002: a target more than 2 h in the past is OVER — the UI must render
    // a completed state instead of a zeroed "T-MINUS COUNTDOWN" grid.
    if (diff < -7200000) {
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        isCompleted: true,
        isTbd: false,
        isLive: false,
      };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return {
      days,
      hours,
      minutes,
      seconds,
      isCompleted: false,
      isTbd: false,
      isLive: false,
    };
  }, [targetDateIso]);

  // Initialize with static default state to ensure SSR and initial client hydration match
  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isCompleted: false,
    isTbd: false,
    isLive: false,
  });

  useEffect(() => {
    // Defer initial tick to next animation frame to avoid synchronous setState inside effect
    const frameId = requestAnimationFrame(() => {
      setTime(calculateTimeRemaining());
    });

    const timer = setInterval(() => {
      setTime(calculateTimeRemaining());
    }, 1000);

    return () => {
      cancelAnimationFrame(frameId);
      clearInterval(timer);
    };
  }, [calculateTimeRemaining]);

  // UI-002: the string tells the truth about the state — a "T-0d 0h 0m 0s"
  // countdown never masquerades as active for an expired or absent target.
  const formattedTime = time.isTbd
    ? 'TBD'
    : time.isCompleted
      ? 'MISSION COMPLETE'
      : `T-${time.days}d ${time.hours}h ${time.minutes}m ${time.seconds}s`;

  return { ...time, formattedTime };
}