import type { Case, CaseFilters } from '../api/types';
import { useInfiniteList } from './useInfiniteList';

/** Individual cases for the scrollable detail table. More rows load as the user scrolls. */
export function useCases(filters: CaseFilters, batchSize?: number) {
  return useInfiniteList<Case>('cases', '/cases', { ...filters }, batchSize);
}
