'use client';

import { useState, useEffect } from 'react';
import { SpaceXApiService } from '@/services/spacex-api';
import { Launch } from '@/types/launch';
import { useLaunches } from '@/hooks/use-launches';
import { LaunchFilter } from '@/components/features/launches/launch-filter';
import { LaunchGrid } from '@/components/features/launches/launch-grid';
import { Spinner } from '@/components/ui/spinner';

export default function LaunchesPage() {
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchManifest() {
      try {
        const data = await SpaceXApiService.getAllLaunches();
        setLaunches(data);
      } finally {
        setIsLoading(false);
      }
    }
    fetchManifest();
  }, []);

  const {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    sortOrder,
    setSortOrder,
    filteredLaunches,
    totalCount,
  } = useLaunches({ initialLaunches: launches });

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      <div className="space-y-2 border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
          Flight Manifest
        </h1>
        <p className="text-xs font-mono text-slate-400 uppercase tracking-widest">
          Complete Orbital & Suborbital Mission History
        </p>
      </div>

      <LaunchFilter
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusChange={setStatusFilter}
        sortOrder={sortOrder}
        onSortChange={setSortOrder}
        totalResults={totalCount}
      />

      {isLoading ? (
        <div className="flex justify-center items-center py-24">
          <Spinner size="xl" variant="accent" />
        </div>
      ) : (
        <LaunchGrid launches={filteredLaunches} />
      )}
    </div>
  );
}