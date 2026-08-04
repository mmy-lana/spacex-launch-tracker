import { notFound } from 'next/navigation';
import { SpaceXApiService } from '@/services/spacex-api';
import { LaunchDetail } from '@/components/features/launches/launch-detail';
import { RocketSpecCard } from '@/components/features/rockets/rocket-spec-card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const revalidate = 3600;

interface LaunchDetailPageProps {
  params: Promise<{
    flightNumber: string;
  }>;
}

export default async function LaunchDetailPage({ params }: LaunchDetailPageProps) {
  const resolvedParams = await params;
  const launch = await SpaceXApiService.getLaunchByFlightNumber(resolvedParams.flightNumber);

  if (!launch) {
    notFound();
  }

  const rocket = await SpaceXApiService.getRocketById('starship-v2');

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div>
        <Link href="/launches">
          <Button variant="ghost" size="sm" className="mb-4">
            ← Back to Manifest
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <div className="lg:col-span-2">
          <LaunchDetail launch={launch} />
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-bold text-white font-sans">Launch Vehicle</h3>
          <RocketSpecCard rocket={rocket} />
        </div>
      </div>
    </div>
  );
}