import { notFound } from 'next/navigation';
import { SpaceXApiService } from '@/services/spacex-api';
import { Launch } from '@/types/launch';
import { Rocket } from '@/types/rocket';
import { LaunchDetail } from '@/components/features/launches/launch-detail';
import { RocketSpecCard } from '@/components/features/rockets/rocket-spec-card';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const revalidate = 3600;

interface LaunchDetailPageProps {
  params: Promise<{
    flightNumber: string;
  }>;
}

/**
 * SEO-002: per-flight metadata. Never throws — an unreachable upstream falls
 * back to an honest generic title instead of a broken or misleading one.
 */
export async function generateMetadata({
  params,
}: LaunchDetailPageProps): Promise<Metadata> {
  const { flightNumber } = await params;
  const canonicalPath = `/launches/${encodeURIComponent(flightNumber)}`;

  let launch: Launch | null = null;
  try {
    launch = await SpaceXApiService.getLaunchByFlightNumber(flightNumber);
  } catch {
    launch = null; // upstream outage: generic (honest) metadata below
  }

  const title = launch ? `${launch.name} — Flight #${launch.flight_number}` : `Flight #${flightNumber}`;
  const description = launch?.details
    ? launch.details.slice(0, 160)
    : `Mission schedule and vehicle details for SpaceX flight #${flightNumber}.`;

  return {
    title,
    description,
    alternates: { canonical: canonicalPath },
    openGraph: {
      title,
      description,
      url: canonicalPath,
    },
    twitter: { card: 'summary', title, description },
  };
}

/**
 * Honest error state for upstream outages: the flight is NOT confirmed missing,
 * the data source is simply unreachable right now.
 */
function UpstreamUnavailable({ flightNumber }: { flightNumber: string }) {
  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/launches" className="mb-4 inline-flex min-h-9 items-center">
        <Button variant="ghost" size="sm">
          ← Back to Manifest
        </Button>
      </Link>
      <div
        role="alert"
        className="rounded-xl border border-abort-900/60 bg-abort-950/20 p-8 text-center space-y-3"
      >
        <p className="text-xs font-mono tracking-widest text-abort-400">
          UPSTREAM DATA UNAVAILABLE
        </p>
        <h1 className="text-2xl font-bold text-white font-sans">
          Launch data is temporarily unavailable
        </h1>
        <p className="text-sm text-graphite-300 max-w-lg mx-auto">
          The SpaceX API could not be reached. This is a data-source outage —
          flight {flightNumber} has <strong className="text-graphite-200">not</strong>{' '}
          been confirmed missing. Please try again shortly.
        </p>
        <Link href={`/launches/${flightNumber}`} className="inline-flex min-h-9 items-center">
          <Button variant="outline" size="sm">
            Retry
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default async function LaunchDetailPage({ params }: LaunchDetailPageProps) {
  const resolvedParams = await params;
  const flightNumber = resolvedParams.flightNumber;

  let launch: Launch | null;
  try {
    launch = await SpaceXApiService.getLaunchByFlightNumber(flightNumber);
  } catch {
    // Upstream outage: an honest error state, never fabricated data and never
    // a misleading 404 for a flight that may exist.
    return <UpstreamUnavailable flightNumber={flightNumber} />;
  }

  if (!launch) {
    // The upstream dataset is healthy and genuinely has no such flight.
    notFound();
  }

  // BUG-003: specs come from THIS mission's rocket id — never a hard-coded
  // one. Two honest fallbacks: "not on record" when the id is unknown,
  // "upstream outage" when the data source is unreachable.
  let rocket: Rocket | null = null;
  let rocketFallback: 'unknown' | 'outage' | null = null;
  if (!launch.rocket) {
    rocketFallback = 'unknown';
  } else {
    try {
      rocket = await SpaceXApiService.getRocketById(launch.rocket);
    } catch {
      rocketFallback = 'outage'; // degrade honestly below: no fabricated specs
    }
    if (!rocket && rocketFallback === null) rocketFallback = 'unknown';
  }

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link href="/launches" className="mb-4 inline-flex min-h-9 items-center">
          <Button variant="ghost" size="sm">
            ← Back to Manifest
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <LaunchDetail launch={launch} />
        </div>

        <div className="space-y-6">
          <h2 className="text-lg font-bold text-white font-sans">Launch Vehicle</h2>
          {rocket ? (
            <RocketSpecCard rocket={rocket} />
          ) : (
            <div
              role="alert"
              className="rounded-xl border border-abort-900/60 bg-abort-950/20 p-4 font-mono text-xs text-graphite-300"
            >
              {rocketFallback === 'outage'
                ? 'VEHICLE SPECS TEMPORARILY UNAVAILABLE (UPSTREAM OUTAGE)'
                : 'NO VEHICLE SPECIFICATIONS ON RECORD FOR THIS MISSION'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
