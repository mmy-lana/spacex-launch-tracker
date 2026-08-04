'use client';

import { FilterStatus, SortOrder } from '@/hooks/use-launches';
import { Button } from '@/components/ui/button';

export interface LaunchFilterProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  statusFilter: FilterStatus;
  onStatusChange: (status: FilterStatus) => void;
  sortOrder: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  totalResults: number;
}

export const LaunchFilter = ({
  searchTerm,
  onSearchChange,
  statusFilter,
  onStatusChange,
  sortOrder,
  onSortChange,
  totalResults,
}: LaunchFilterProps) => {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-slate-800 bg-slate-900/40 p-4 backdrop-blur-md">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="w-full md:w-80">
          <input
            type="text"
            placeholder="Search mission or flight #..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full h-10 rounded-lg border border-slate-800 bg-slate-950 px-3 font-mono text-xs text-white placeholder-slate-500 focus:border-slate-500 focus:outline-none focus:ring-1 focus:ring-slate-500"
          />
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {(['all', 'upcoming', 'success', 'failed'] as FilterStatus[]).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={statusFilter === status ? 'primary' : 'outline'}
              onClick={() => onStatusChange(status)}
            >
              {status}
            </Button>
          ))}
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-slate-500">SORT:</span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onSortChange(sortOrder === 'newest' ? 'oldest' : 'newest')}
          >
            {sortOrder === 'newest' ? 'NEWEST FIRST ↓' : 'OLDEST FIRST ↑'}
          </Button>
        </div>
      </div>

      <div className="flex justify-between items-center text-xs font-mono text-slate-500 pt-2 border-t border-slate-800/40">
        <span>SHOWING {totalResults} MISSIONS</span>
        {searchTerm && (
          <button
            onClick={() => onSearchChange('')}
            className="hover:text-white underline cursor-pointer"
          >
            Clear Search
          </button>
        )}
      </div>
    </div>
  );
};