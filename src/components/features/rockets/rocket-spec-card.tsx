import { Rocket } from '@/types/rocket';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatPayloadMass } from '@/lib/utils';

export interface RocketSpecCardProps {
  rocket: Rocket;
}

export const RocketSpecCard = ({ rocket }: RocketSpecCardProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{rocket.name} Specification</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 font-mono text-xs">
        <div className="flex justify-between border-b border-graphite-900 pb-2">
          <span className="text-graphite-400">HEIGHT</span>
          <span className="text-white">{rocket.height.meters} m ({rocket.height.feet} ft)</span>
        </div>
        <div className="flex justify-between border-b border-graphite-900 pb-2">
          <span className="text-graphite-400">DIAMETER</span>
          <span className="text-white">{rocket.diameter.meters} m ({rocket.diameter.feet} ft)</span>
        </div>
        <div className="flex justify-between border-b border-graphite-900 pb-2">
          <span className="text-graphite-400">TOTAL MASS</span>
          <span className="text-white">{formatPayloadMass(rocket.mass.kg)}</span>
        </div>
        <div className="flex justify-between border-b border-graphite-900 pb-2">
          <span className="text-graphite-400">STAGES</span>
          <span className="text-white">{rocket.stages}</span>
        </div>
        <div className="flex justify-between border-b border-graphite-900 pb-2">
          <span className="text-graphite-400">FIRST FLIGHT</span>
          <span className="text-white">{rocket.first_flight}</span>
        </div>
      </CardContent>
    </Card>
  );
};