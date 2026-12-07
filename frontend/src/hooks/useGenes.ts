import type { CaseFilters, GeneFilters, GeneLink } from '../api/types';
import { useInfiniteList } from './useInfiniteList';

/** Genes linked to the cancers in the current selection, as a scrollable list. */
export function useGenes(filters: CaseFilters, geneFilters: GeneFilters = {}, batchSize?: number) {
  return useInfiniteList<GeneLink>('genes', '/genes', { ...filters, ...geneFilters }, batchSize);
}
