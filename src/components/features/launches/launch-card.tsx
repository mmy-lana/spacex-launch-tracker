import Link from 'next/link';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Launch } from '@/types/launch';
import { formatSpaceDate } from '@/lib/utils';

export interface LaunchCardProps {
  launch: Launch;
}

export const LaunchCard = ({ launch }: LaunchCardProps) => {
  const getBadgeVariant = () => {
    if (launch.upcoming) return 'upcoming';
    if (launch.success) return 'success';
    return 'failure';
  };

  const getStatusLabel = () => {
    if (launch.upcoming) return 'UPCOMING';
    if (launch.success) return 'SUCCESSFUL';
    return 'FAILED';
  };

  return (
    <Card className="flex flex-col justify-between hover:border-slate-600 transition-all duration-300">
      <CardHeader>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="font-mono text-xs font-bold text-slate-400">
            FLIGHT #{launch.flight_number}
          </span>
          <Badge variant={getBadgeVariant()} pulse={launch.upcoming}>
            {getStatusLabel()}
          </Badge>
        </div>
        <CardTitle className="text-lg line-clamp-1 group-hover:text-cyan-400">
          {launch.name}
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-3 flex-1">
        <div className="font-mono text-xs text-slate-400">
          {formatSpaceDate(launch.date_utc)}
        </div>
        <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
          {launch.details || 'No extended flight log notes provided for this mission.'}
        </p>
      </CardContent>

      <CardFooter className="pt-4 justify-between border-t border-slate-900/60">
        <Link href={`/launches/${launch.flight_number}`} className="w-full">
          <Button variant="secondary" size="sm" className="w-full">
            Full Flight Details →
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};