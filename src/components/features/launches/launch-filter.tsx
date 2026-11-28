'use client';

import { useId } from 'react';
import { FilterStatus, SortOrder } from '@/hooks/use-launches';
import { Button } from '@/components/ui/button';

const STATUS_LABELS: Record<FilterStatus, string> = {
  all: 'All',
  upcoming: 'Upcoming',
  success: 'Successful',
  failed: 'Failed',
};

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
  // A visible search affordance still needs a programmatic label: a
  // placeholder is not a label (axe `label`), and it disappears on typing.
  const searchId = useId();

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-graphite-800 bg-graphite-900/40 p-4 backdrop-blur-md">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search Input */}
        <div className="w-full md:w-80">
          <label
            htmlFor={searchId}
            className="mb-1 block font-mono text-[10px] uppercase tracking-widest text-graphite-300"
          >
            Search missions
          </label>
          <input
            id={searchId}
            type="search"
            placeholder="Mission name or flight #"
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="h-10 w-full rounded-lg border border-graphite-800 bg-graphite-950 px-3 font-mono text-xs text-white placeholder-graphite-400 focus-visible:border-plume-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-plume-400"
          />
        </div>

        {/* Filter buttons are a mutually exclusive set, so they expose
            `aria-pressed` inside a labelled group rather than relying on colour
            alone to say which one is active. */}
        <div
          role="group"
          aria-label="Filter by mission status"
          className="flex flex-wrap items-center gap-2"
        >
          {(['all', 'upcoming', 'success', 'failed'] as FilterStatus[]).map((status) => (
            <Button
              key={status}
              size="sm"
              variant={statusFilter === status ? 'primary' : 'outline'}
              aria-pressed={statusFilter === status}
              onClick={() => onStatusChange(status)}
            >
              {STATUS_LABELS[status]}
            </Button>
          ))}
        </div>

        {/* Sort Controls */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="text-graphite-300" id="sort-label">
            SORT:
          </span>
          <Button
            size="sm"
            variant="ghost"
            aria-describedby="sort-label"
            onClick={() => onSortChange(sortOrder === 'newest' ? 'oldest' : 'newest')}
          >
            {sortOrder === 'newest' ? 'NEWEST FIRST ↓' : 'OLDEST FIRST ↑'}
          </Button>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-graphite-800/40 pt-2 font-mono text-xs text-graphite-300">
        {/* The result count is the filter's own feedback, so it is announced
            politely instead of only being painted on screen. */}
        <span role="status" aria-live="polite">
          SHOWING {totalResults} MISSIONS
        </span>
        {searchTerm && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="flex min-h-6 items-center px-1 py-1.5 underline underline-offset-4 hover:text-white"
          >
            Clear Search
          </button>
        )}
      </div>
    </div>
  );
};