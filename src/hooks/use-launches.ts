'use client';

import { useState, useMemo } from 'react';
import { Launch } from '@/types/launch';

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

        // Status filter
        let matchesStatus = true;
        if (statusFilter === 'upcoming') {
          matchesStatus = launch.upcoming === true;
        } else if (statusFilter === 'success') {
          matchesStatus = launch.upcoming === false && launch.success === true;
        } else if (statusFilter === 'failed') {
          matchesStatus = launch.upcoming === false && launch.success === false;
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