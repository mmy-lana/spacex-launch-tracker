'use client';

import Link from 'next/link';
import { Launch } from '@/types/launch';
import { useCountdown } from '@/hooks/use-countdown';
import { CountdownTimer } from '@/components/ui/countdown-timer';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatSpaceDate } from '@/lib/utils';

export interface HeroCountdownProps {
  nextLaunch: Launch;
}

export const HeroCountdown = ({ nextLaunch }: HeroCountdownProps) => {
  const { days, hours, minutes, seconds, isLive, isCompleted, isTbd } = useCountdown(
    nextLaunch.date_utc
  );

  return (
    <section className="relative overflow-hidden rounded-2xl border border-graphite-800 bg-gradient-to-b from-graphite-900/90 via-graphite-950 to-graphite-950 p-6 md:p-12 backdrop-blur-2xl shadow-2xl">
      {/* Deep Space Glowing Accent Grid */}
      <div className="absolute -top-24 -left-24 h-72 w-72 rounded-full bg-plume-500/10 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-plume-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center space-y-8">
        <div className="flex flex-wrap items-center justify-center gap-3">
          {/* UI-002: the badge reflects the real target state — a stale
              "next" mission that already flew is never labeled "NEXT MISSION". */}
          <Badge
            variant={isLive ? 'success' : isCompleted || isTbd ? 'neutral' : 'upcoming'}
            pulse={!isCompleted && !isTbd}
          >
            {isLive
              ? 'LIVE LAUNCH IN PROGRESS'
              : isCompleted
                ? 'MISSION COMPLETE'
                : isTbd
                  ? 'TBD'
                  : 'NEXT MISSION'}
          </Badge>
          <Badge variant="neutral">FLIGHT #{nextLaunch.flight_number}</Badge>
        </div>

        <div className="space-y-3 max-w-3xl">
          <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-white font-sans">
            {nextLaunch.name}
          </h1>
          <p className="text-sm md:text-base text-graphite-200 font-mono">
            TARGET DATE: {formatSpaceDate(nextLaunch.date_utc)}
          </p>
          <p className="text-xs md:text-sm text-graphite-300 leading-relaxed line-clamp-3 max-w-2xl mx-auto">
            {nextLaunch.details || 'No mission notes have been published for this flight.'}
          </p>
        </div>

        {/* Dynamic Live Countdown Element */}
        <div className="w-full max-w-2xl py-4 border-y border-graphite-800/80 bg-black/40 rounded-xl px-4">
          <CountdownTimer
            days={days}
            hours={hours}
            minutes={minutes}
            seconds={seconds}
            isLive={isLive}
            isCompleted={isCompleted}
            isTbd={isTbd}
            size="lg"
          />
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <Link href={`/launches/${nextLaunch.flight_number}`}>
            <Button size="lg" variant="primary">
              Mission Notes
            </Button>
          </Link>
          {nextLaunch.links.webcast && (
            <a
              // Upstream sometimes stores a bare handle rather than a URL; send
              // those to the official channel instead of inventing a deep link.
              href={
                nextLaunch.links.webcast.startsWith('http')
                  ? nextLaunch.links.webcast
                  : 'https://www.youtube.com/@SpaceX'
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" variant="outline">
                Watch Webcast ↗
              </Button>
            </a>
          )}
        </div>
      </div>
    </section>
  );
};