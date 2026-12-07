import { useContext } from 'react';
import { FiltersContext } from '../context/filtersContext';

/** The dashboard's shared filters. Must be used inside <FiltersProvider>. */
export function useFilters() {
  const ctx = useContext(FiltersContext);
  if (!ctx) throw new Error('useFilters must be used inside <FiltersProvider>');
  return ctx;
}
