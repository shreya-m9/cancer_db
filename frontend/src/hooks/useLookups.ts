import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../api/client';
import type { Lookups } from '../api/types';

/** Options for every filter control. Fetched once and cached for the whole session. */
export function useLookups() {
  return useQuery({
    queryKey: ['lookups'],
    queryFn: ({ signal }) => apiGet<Lookups>('/lookups', {}, signal),
    staleTime: Infinity, // the options don't change while the dashboard is open
  });
}
