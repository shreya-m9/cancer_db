import { createContext } from 'react';
import type { ChartConfig } from '../charts/chartConfig';

export interface ChartsContextValue {
  charts: ChartConfig[];
  addChart: (chart: ChartConfig) => void;
  updateChart: (id: string, changes: Partial<Omit<ChartConfig, 'id'>>) => void;
  removeChart: (id: string) => void;
  /** Move a chart up (-1) or down (+1) in the layout. */
  moveChart: (id: string, direction: -1 | 1) => void;
  resetCharts: () => void;
}

/** Provided by <ChartsProvider>, read with useCharts(). */
export const ChartsContext = createContext<ChartsContextValue | null>(null);
