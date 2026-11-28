import { SpaceXApiService } from '@/services/spacex-api';
import { HeroCountdown } from '@/components/features/countdown/hero-countdown';
import { LaunchCard } from '@/components/features/launches/launch-card';
import { RocketSpecCard } from '@/components/features/rockets/rocket-spec-card';
import { getLaunchDisplayStatus } from '@/lib/launch-status';
import { Rocket } from '@/types/rocket';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const revalidate = 3600;

// SEO-002: home-route metadata (canonical + OG/Twitter inherit the root
// title/description via `metadataBase` in the root layout).
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { url: '/' },
};

export default async function HomePage() {
  const result = await loadHomeData();
  if (!result) {
    return (
      <div className="container mx-auto max-w-3xl px-4 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Launch schedule unavailable</h1>
        <p className="mt-4 text-graphite-300">The SpaceX feed could not be reached. Please try again later.</p>
        <Link href="/launches" className="mt-8 inline-block"><Button variant="outline">Open launch manifest</Button></Link>
      </div>
    );
  }
  return <HomeContent nextLaunch={result.nextLaunch} allLaunches={result.allLaunches} />;
}

async function loadHomeData() {
  try {
    return {
      nextLaunch: await SpaceXApiService.getNextLaunch(),
      allLaunches: await SpaceXApiService.getAllLaunches(),
    };
  } catch {
    return null;
  }
}

async function HomeContent({ nextLaunch, allLaunches }: { nextLaunch: Awaited<ReturnType<typeof SpaceXApiService.getNextLaunch>>; allLaunches: Awaited<ReturnType<typeof SpaceXApiService.getAllLaunches>> }) {
  // BUG-003: the featured specs are the NEXT MISSION's actual vehicle — never
  // a hard-coded rocket id. Honest degrade when the id is unknown or the
  // upstream is unreachable.
  let featuredRocket: Rocket | null = null;
  try {
    featuredRocket = await SpaceXApiService.getRocketById(nextLaunch.rocket);
  } catch {
    featuredRocket = null; // upstream outage: degrade honestly below
  }

  // BUG-002: past/future comes from date_utc vs now, not the stale `upcoming`
  // flag — a flown mission must not vanish from (or linger in) the logs.
  const recentLaunches = allLaunches
    .filter((l) => getLaunchDisplayStatus(l) !== 'upcoming')
    .slice(0, 3);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-16">
      {/* Hero Section */}
      <HeroCountdown nextLaunch={nextLaunch} />

      {/* Recent Missions Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-graphite-800 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white font-sans">
              Recent Flight Logs
            </h2>
            <p className="text-xs font-mono text-graphite-300 mt-1">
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
        <div className="border-b border-graphite-800 pb-4">
          <h2 className="text-2xl font-bold tracking-tight text-white font-sans">
            Featured Launch Vehicle
          </h2>
          <p className="text-xs font-mono text-graphite-300 mt-1">
            TECHNICAL SPECIFICATIONS FOR THE NEXT MISSION&apos;S LAUNCH VEHICLE
          </p>
        </div>

        {featuredRocket ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xl font-bold text-white">{featuredRocket.name}</h3>
            <p className="text-sm text-graphite-200 leading-relaxed">
              {featuredRocket.description}
            </p>
            <div className="p-4 rounded-xl border border-graphite-800 bg-graphite-900/40 font-mono text-xs text-graphite-300 space-y-2">
              <div className="flex justify-between">
                <span>MANUFACTURER:</span>
                <span className="text-white">{featuredRocket.company} ({featuredRocket.country})</span>
              </div>
              <div className="flex justify-between">
                <span>ESTIMATED COST PER LAUNCH:</span>
                <span className="text-white">${(featuredRocket.cost_per_launch / 1000000).toFixed(1)}M USD</span>
              </div>
            </div>
          </div>

          <RocketSpecCard rocket={featuredRocket} />
        </div>
        ) : (
          <div
            role="alert"
            className="rounded-xl border border-abort-900/60 bg-abort-950/20 p-4 font-mono text-xs text-graphite-300"
          >
            VEHICLE SPECIFICATIONS UNAVAILABLE FOR THIS MISSION (UNKNOWN VEHICLE OR
            UPSTREAM OUTAGE)
          </div>
        )}
      </section>
    </div>
  );
}