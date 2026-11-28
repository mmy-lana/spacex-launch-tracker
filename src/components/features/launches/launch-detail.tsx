import { Launch } from '@/types/launch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getLaunchDisplayStatus } from '@/lib/launch-status';
import { formatSpaceDate } from '@/lib/utils';

export interface LaunchDetailProps {
  launch: Launch;
}

// BUG-002 residual: display status derives from date_utc vs now (with the
// shared grace window), never the stale upstream `upcoming` flag verbatim.
const STATUS_BADGE: Record<
  ReturnType<typeof getLaunchDisplayStatus>,
  { variant: 'upcoming' | 'success' | 'failure' | 'neutral'; label: string }
> = {
  upcoming: { variant: 'upcoming', label: 'UPCOMING' },
  success: { variant: 'success', label: 'SUCCESS' },
  failure: { variant: 'failure', label: 'FAILED' },
  tbd: { variant: 'neutral', label: 'TBD' },
};

export const LaunchDetail = ({ launch }: LaunchDetailProps) => {
  const status = STATUS_BADGE[getLaunchDisplayStatus(launch)];

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="border-b border-graphite-800 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <Badge variant={status.variant}>{status.label}</Badge>
          <span className="font-mono text-xs text-graphite-300">
            FLIGHT NUMBER #{launch.flight_number}
          </span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white">{launch.name}</h1>
        <p className="font-mono text-sm text-graphite-300 mt-2">
          LAUNCH TIME: {formatSpaceDate(launch.date_utc)}
        </p>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle as="h2">Mission Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 font-mono text-xs">
            <div className="flex justify-between border-b border-graphite-800/80 pb-2">
              <span className="text-graphite-400">FLIGHT NUMBER</span>
              <span className="text-white">#{launch.flight_number}</span>
            </div>
            <div className="flex justify-between border-b border-graphite-800/80 pb-2">
              <span className="text-graphite-400">STATIC FIRE DATE</span>
              <span className="text-white">
                {launch.static_fire_date_utc ? formatSpaceDate(launch.static_fire_date_utc) : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between border-b border-graphite-800/80 pb-2">
              <span className="text-graphite-400">LAUNCH WINDOW</span>
              <span className="text-white">{launch.window ? `${launch.window} sec` : 'Instantaneous'}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle as="h2">Mission Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-graphite-200 leading-relaxed">
              {launch.details || 'No detailed flight log available for this entry.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};