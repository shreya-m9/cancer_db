import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '../api/client';
import type { Case, CaseFilters, Paged, Pagination } from '../api/types';

/** One page of individual cases for the detail table. */
export function useCases(filters: CaseFilters, page: Pagination = {}) {
  return useQuery({
    queryKey: ['cases', filters, page],
    queryFn: ({ signal }) => apiGet<Paged<Case>>('/cases', { ...filters, ...page }, signal),
    placeholderData: keepPreviousData, // no empty flash when turning pages
  });
}
