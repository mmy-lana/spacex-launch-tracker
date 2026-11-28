'use client';

import { useState, useMemo } from 'react';
import { Launch } from '@/types/launch';
import { getLaunchDisplayStatus } from '@/lib/launch-status';

export type FilterStatus = 'all' | 'upcoming' | 'success' | 'failed';
export type SortOrder = 'newest' | 'oldest';

export interface UseLaunchesProps {
  initialLaunches: Launch[];
}

export function useLaunches({ initialLaunches }: UseLaunchesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');

  const filteredLaunches = useMemo(() => {
    return initialLaunches
      .filter((launch) => {
        // Search term filter
        const query = searchTerm.toLowerCase().trim();
        const matchesName = launch.name.toLowerCase().includes(query);
        const matchesFlightNumber = String(launch.flight_number).includes(query);
        const matchesDetails = launch.details?.toLowerCase().includes(query) ?? false;
        const matchesSearch = !query || matchesName || matchesFlightNumber || matchesDetails;

        // Status filter (BUG-002: derived from date_utc vs now, never the
        // stale upstream `upcoming` flag alone).
        let matchesStatus = true;
        if (statusFilter !== 'all') {
          const status = getLaunchDisplayStatus(launch);
          if (statusFilter === 'upcoming') {
            matchesStatus = status === 'upcoming';
          } else if (statusFilter === 'success') {
            matchesStatus = status === 'success';
          } else if (statusFilter === 'failed') {
            matchesStatus = status === 'failure';
          }
        }

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => {
        if (sortOrder === 'newest') {
          return b.flight_number - a.flight_number;
        }
        return a.flight_number - b.flight_number;
      });
  }, [initialLaunches, searchTerm, statusFilter, sortOrder]);

  return {
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    sortOrder,
    setSortOrder,
    filteredLaunches,
    totalCount: filteredLaunches.length,
  };
}