import { Launch } from '@/types/launch';
import { LaunchCard } from '@/components/features/launches/launch-card';

export interface LaunchGridProps {
  launches: Launch[];
}

export const LaunchGrid = ({ launches }: LaunchGridProps) => {
  if (launches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-graphite-800 rounded-xl">
        <p className="font-mono text-sm text-graphite-300">NO MISSIONS FOUND</p>
        <p className="mt-1 text-xs text-graphite-300">Try clearing the search query or choosing another status.</p>
      </div>
    );
  }

  return (
    // The manifest's own h1 is followed directly by mission cards, so the card
    // titles are h2 here; the home page nests the same card under an h2 section
    // and keeps the default h3 (heading order never skips a level).
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {launches.map((launch) => (
        <LaunchCard key={launch.id} launch={launch} headingLevel="h2" />
      ))}
    </div>
  );
};