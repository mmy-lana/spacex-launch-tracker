import Link from 'next/link';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Launch } from '@/types/launch';
import { formatSpaceDate } from '@/lib/utils';

export interface CountdownCardProps {
  launch: Launch;
}

export const CountdownCard = ({ launch }: CountdownCardProps) => {
  return (
    <Card className="hover:border-graphite-600 transition-all duration-300">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <Badge variant="upcoming" pulse>
            FLIGHT #{launch.flight_number}
          </Badge>
          <span className="font-mono text-xs text-graphite-300">
            {formatSpaceDate(launch.date_utc)}
          </span>
        </div>
        <CardTitle className="text-lg line-clamp-1">{launch.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <p className="text-xs text-graphite-300 line-clamp-2">
          {launch.details || 'No mission notes have been published for this flight yet.'}
        </p>
      </CardContent>
      <CardFooter className="justify-between pt-2">
        <Link href={`/launches/${launch.flight_number}`}>
          <Button variant="outline" size="sm">
            View Mission →
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
};