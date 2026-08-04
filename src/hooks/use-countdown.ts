'use client';

import { useState, useEffect, useCallback } from 'react';

export interface CountdownResult {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isCompleted: boolean;
  isLive: boolean;
  formattedTime: string;
}

/**
 * Precision Hook for calculating real-time T-Minus countdown intervals.
 */
export function useCountdown(targetDateIso?: string | null): CountdownResult {
  const calculateTimeRemaining = useCallback(() => {
    if (!targetDateIso) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isCompleted: true, isLive: false };
    }

    const targetTime = new Date(targetDateIso).getTime();
    const now = new Date().getTime();
    const diff = targetTime - now;

    // Active launch window (within 2 hours after launch)
    if (diff <= 0 && diff >= -7200000) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isCompleted: false, isLive: true };
    }

    if (diff < -7200000) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, isCompleted: true, isLive: false };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    return { days, hours, minutes, seconds, isCompleted: false, isLive: false };
  }, [targetDateIso]);

  // Initialize with static default state to ensure SSR and initial client hydration match
  const [time, setTime] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isCompleted: false,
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

  const formattedTime = `T-${time.days}d ${time.hours}h ${time.minutes}m ${time.seconds}s`;

  return { ...time, formattedTime };
}