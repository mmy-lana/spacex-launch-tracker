'use client';

import { useState, useEffect, useCallback } from 'react';
import { SpaceXApiService } from '@/services/spacex-api';
import { Launch } from '@/types/launch';
import { useLaunches } from '@/hooks/use-launches';
import { LaunchFilter } from '@/components/features/launches/launch-filter';
import { LaunchGrid } from '@/components/features/launches/launch-grid';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';

export default function LaunchesPage() {
  const [launches, setLaunches] = useState<Launch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  // REL-002: an explicit error state so "failed to load" can never be
  // mistaken for a genuinely empty manifest.
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function fetchManifest() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const data = await SpaceXApiService.getAllLaunches();
        if (!cancelled) {
          setLaunches(data);
          setLoadError(null);
        }
      } catch {
        if (!cancelled) {
          setLaunches([]);
          setLoadError(
            'The flight manifest could not be loaded. The SpaceX data source is unreachable right now.'
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    fetchManifest();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const handleRetry = useCallback(() => {
    setAttempt((a) => a + 1);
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
      <div className="space-y-2 border-b border-graphite-800 pb-6">
        <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">
          Flight Manifest
        </h1>
        <p className="text-xs font-mono text-graphite-300 uppercase tracking-widest">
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
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-xl border border-abort-900/60 bg-abort-950/20 p-8 text-center space-y-4"
        >
          <p className="text-xs font-mono tracking-widest text-abort-400">
            MANIFEST UNAVAILABLE
          </p>
          <h2 className="text-xl font-bold text-white font-sans">
            Failed to load the flight manifest
          </h2>
          <p className="text-sm text-graphite-300 max-w-lg mx-auto">{loadError}</p>
          <Button variant="outline" size="sm" onClick={handleRetry}>
            Retry
          </Button>
        </div>
      ) : (
        <LaunchGrid launches={filteredLaunches} />
      )}
    </div>
  );
}
