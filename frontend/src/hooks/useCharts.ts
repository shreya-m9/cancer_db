import { useContext } from 'react';
import { ChartsContext } from '../context/chartsContext';

/** The user's list of charts, and functions to add/edit/remove/reorder them. Use inside <ChartsProvider>. */
export function useCharts() {
  const ctx = useContext(ChartsContext);
  if (!ctx) throw new Error('useCharts must be used inside <ChartsProvider>');
  return ctx;
}
