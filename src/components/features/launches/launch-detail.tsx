import { Launch } from '@/types/launch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatSpaceDate } from '@/lib/utils';

export interface LaunchDetailProps {
  launch: Launch;
}

export const LaunchDetail = ({ launch }: LaunchDetailProps) => {
  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div className="border-b border-slate-800 pb-6">
        <div className="flex items-center gap-3 mb-3">
          <Badge variant={launch.upcoming ? 'upcoming' : launch.success ? 'success' : 'failure'}>
            {launch.upcoming ? 'UPCOMING' : launch.success ? 'SUCCESS' : 'FAILED'}
          </Badge>
          <span className="font-mono text-xs text-slate-400">
            FLIGHT NUMBER #{launch.flight_number}
          </span>
        </div>
        <h1 className="text-3xl md:text-5xl font-black text-white">{launch.name}</h1>
        <p className="font-mono text-sm text-slate-400 mt-2">
          LAUNCH TIME: {formatSpaceDate(launch.date_utc)}
        </p>
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Telemetry Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 font-mono text-xs">
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-500">FLIGHT NUMBER</span>
              <span className="text-white">#{launch.flight_number}</span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-500">STATIC FIRE DATE</span>
              <span className="text-white">
                {launch.static_fire_date_utc ? formatSpaceDate(launch.static_fire_date_utc) : 'N/A'}
              </span>
            </div>
            <div className="flex justify-between border-b border-slate-800/80 pb-2">
              <span className="text-slate-500">LAUNCH WINDOW</span>
              <span className="text-white">{launch.window ? `${launch.window} sec` : 'Instantaneous'}</span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Mission Description</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-slate-300 leading-relaxed">
              {launch.details || 'No detailed flight log available for this entry.'}
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};