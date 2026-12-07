import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { apiGet } from '../api/client';
import type { CaseFilters, GeneFilters, GeneLink, Paged, Pagination } from '../api/types';

/** Genes linked to the cancers in the current selection. */
export function useGenes(filters: CaseFilters, geneFilters: GeneFilters = {}, page: Pagination = {}) {
  return useQuery({
    queryKey: ['genes', filters, geneFilters, page],
    queryFn: ({ signal }) =>
      apiGet<Paged<GeneLink>>('/genes', { ...filters, ...geneFilters, ...page }, signal),
    placeholderData: keepPreviousData,
  });
}
