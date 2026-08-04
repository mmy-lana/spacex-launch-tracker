import { SpaceXApiService } from '@/services/spacex-api';
import { HeroCountdown } from '@/components/features/countdown/hero-countdown';
import { LaunchCard } from '@/components/features/launches/launch-card';
import { RocketSpecCard } from '@/components/features/rockets/rocket-spec-card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const revalidate = 3600;

export default async function HomePage() {
  const nextLaunch = await SpaceXApiService.getNextLaunch();
  const allLaunches = await SpaceXApiService.getAllLaunches();
  const starshipRocket = await SpaceXApiService.getRocketById('starship-v2');

  const recentLaunches = allLaunches
    .filter((l) => !l.upcoming)
    .slice(0, 3);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Hero Section */}
      <HeroCountdown nextLaunch={nextLaunch} />

      {/* Recent Missions Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white font-sans">
              Recent Flight Logs
            </h2>
            <p className="text-xs font-mono text-slate-400 mt-1">
              LATEST ORBITAL MISSION TELEMETRY
            </p>
          </div>
          <Link href="/launches">
            <Button variant="outline" size="sm">
              View Full Manifest →
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentLaunches.map((launch) => (
            <LaunchCard key={launch.id} launch={launch} />
          ))}
        </div>
      </section>

      {/* Featured Vehicle Section */}
      <section className="space-y-6">
        <div className="border-b border-slate-800 pb-4">
          <h2 className="text-2xl font-bold tracking-tight text-white font-sans">
            Featured Launch Vehicle
          </h2>
          <p className="text-xs font-mono text-slate-400 mt-1">
            NEXT-GENERATION SUPER HEAVY LIFT ARCHITECTURE
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xl font-bold text-white">{starshipRocket.name}</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {starshipRocket.description}
            </p>
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/40 font-mono text-xs text-slate-400 space-y-2">
              <div className="flex justify-between">
                <span>MANUFACTURER:</span>
                <span className="text-white">{starshipRocket.company} ({starshipRocket.country})</span>
              </div>
              <div className="flex justify-between">
                <span>ESTIMATED COST PER LAUNCH:</span>
                <span className="text-white">${(starshipRocket.cost_per_launch / 1000000).toFixed(1)}M USD</span>
              </div>
            </div>
          </div>

          <RocketSpecCard rocket={starshipRocket} />
        </div>
      </section>
    </div>
  );
}