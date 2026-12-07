import { createContext } from 'react';
import type { CaseFilters } from '../api/types';

export interface FiltersContextValue {
  filters: CaseFilters;
  /** Set one filter. Pass undefined or [] to clear it. */
  setFilter: <K extends keyof CaseFilters>(key: K, value: CaseFilters[K]) => void;
  clearFilters: () => void;
}

/** Provided by <FiltersProvider>, read with useFilters(). */
export const FiltersContext = createContext<FiltersContextValue | null>(null);
