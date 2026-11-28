import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Launch } from '@/types/launch';
import { formatSpaceDate } from '@/lib/utils';
import { getLaunchDisplayStatus } from '@/lib/launch-status';

export interface LaunchCardProps {
  launch: Launch;
  /** Heading level for the mission title, so pages keep a valid heading order. */
  headingLevel?: 'h2' | 'h3';
}

export const LaunchCard = ({ launch, headingLevel = 'h3' }: LaunchCardProps) => {
  // BUG-002: status comes from date_utc vs now — a stale `upcoming` flag on
  // an already-flown mission must never render as "UPCOMING".
  const status = getLaunchDisplayStatus(launch);

  const getBadgeVariant = () => {
    if (status === 'upcoming') return 'upcoming';
    if (status === 'success') return 'success';
    if (status === 'failure') return 'failure';
    return 'neutral';
  };

  const getStatusLabel = () => {
    if (status === 'upcoming') return 'UPCOMING';
    if (status === 'success') return 'SUCCESSFUL';
    if (status === 'failure') return 'FAILED';
    return 'COMPLETED (TBD)';
  };

  return (
    <Card className="flex flex-col justify-between hover:border-graphite-600 transition-all duration-300">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold text-graphite-300">
            FLIGHT #{launch.flight_number}
          </span>
          <Badge variant={getBadgeVariant()} pulse={status === 'upcoming'}>
            {getStatusLabel()}
          </Badge>
        </div>
        <CardTitle as={headingLevel} className="line-clamp-1 text-lg group-hover:text-plume-400">
          {launch.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 flex-1">
        <div className="font-mono text-xs text-graphite-300">
          {formatSpaceDate(launch.date_utc)}
        </div>
        <p className="text-xs text-graphite-300 leading-relaxed line-clamp-3">
          {launch.details || 'No extended flight log notes provided for this mission.'}
        </p>
      </CardContent>

      <CardFooter className="pt-4 justify-between border-t border-graphite-900/60">
        <Link href={`/launches/${launch.flight_number}`} className="w-full">
          <Button variant="secondary" size="sm" className="w-full">
            Full Flight Details →
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};