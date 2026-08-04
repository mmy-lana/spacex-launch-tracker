import { Launch } from '@/types/launch';
import { LaunchCard } from '@/components/features/launches/launch-card';

export interface LaunchGridProps {
  launches: Launch[];
}

export const LaunchGrid = ({ launches }: LaunchGridProps) => {
  if (launches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center border border-dashed border-slate-800 rounded-xl">
        <p className="font-mono text-sm text-slate-400">NO MISSIONS FOUND</p>
        <p className="text-xs text-slate-600 mt-1">Try resetting your filter parameters or search query.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {launches.map((launch) => (
        <LaunchCard key={launch.id} launch={launch} />
      ))}
    </div>
  );
};