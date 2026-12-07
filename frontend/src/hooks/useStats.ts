import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '../api/client';
import type { CaseFilters, StatsParams, StatsResult } from '../api/types';

/**
 * Grouped counts and averages for one chart.
 *   const { filters } = useFilters();
 *   const { data } = useStats(filters, { group_by: ['region'] });
 */
export function useStats(filters: CaseFilters, params: StatsParams) {
  return useQuery({
    // Any change to filters or params is a new key, so React Query refetches.
    queryKey: ['stats', filters, params],
    queryFn: ({ signal }) => apiGet<StatsResult>('/stats', { ...filters, ...params }, signal),
    placeholderData: keepPreviousData, // keep the old chart on screen while new data loads
  });
}
