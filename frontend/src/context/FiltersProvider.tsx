import { useCallback, useMemo, useState, type ReactNode } from 'react';
import type { CaseFilters } from '../api/types';
import { FiltersContext, type FiltersContextValue } from './filtersContext';

/**
 * Holds the dashboard's current filters, so the filter panel can change them
 * and every chart/table can read them, without passing props through the layout.
 */
export function FiltersProvider({ children }: { children: ReactNode }) {
  const [filters, setFilters] = useState<CaseFilters>({});

  const setFilter = useCallback<FiltersContextValue['setFilter']>((key, value) => {
    setFilters((prev) => {
      const next = { ...prev };
      const empty = value === undefined || (Array.isArray(value) && value.length === 0);
      if (empty) delete next[key];
      else next[key] = value;
      return next;
    });
  }, []);

  const clearFilters = useCallback(() => setFilters({}), []);

  const value = useMemo(() => ({ filters, setFilter, clearFilters }), [filters, setFilter, clearFilters]);
  return <FiltersContext.Provider value={value}>{children}</FiltersContext.Provider>;
}
