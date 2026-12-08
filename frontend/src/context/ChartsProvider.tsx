import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { defaultCharts, type ChartConfig } from '../charts/chartConfig';
import { ChartsContext, type ChartsContextValue } from './chartsContext';

// Bump the version if ChartConfig changes shape, so old saved layouts are ignored instead of breaking.
const STORAGE_KEY = 'cancer-db.charts.v4'; // v2: 'pie' became 'share'; v3: new starters; v4: chart type follows the statistic

function loadCharts(): ChartConfig[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed as ChartConfig[];
    }
  } catch {
    /* unreadable or corrupted save: fall back to the defaults */
  }
  return defaultCharts();
}

/**
 * Holds the user's dashboard layout: the list of charts they've built.
 * Saved to the browser's localStorage, so it survives a page refresh.
 */
export function ChartsProvider({ children }: { children: ReactNode }) {
  const [charts, setCharts] = useState<ChartConfig[]>(loadCharts);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(charts));
  }, [charts]);

  const addChart = useCallback((chart: ChartConfig) => setCharts((prev) => [...prev, chart]), []);

  const updateChart = useCallback<ChartsContextValue['updateChart']>((id, changes) => {
    setCharts((prev) => prev.map((c) => (c.id === id ? { ...c, ...changes } : c)));
  }, []);

  const removeChart = useCallback((id: string) => setCharts((prev) => prev.filter((c) => c.id !== id)), []);

  const moveChart = useCallback<ChartsContextValue['moveChart']>((id, direction) => {
    setCharts((prev) => {
      const i = prev.findIndex((c) => c.id === id);
      const j = i + direction;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }, []);

  const resetCharts = useCallback(() => setCharts(defaultCharts()), []);

  const value = useMemo(
    () => ({ charts, addChart, updateChart, removeChart, moveChart, resetCharts }),
    [charts, addChart, updateChart, removeChart, moveChart, resetCharts],
  );
  return <ChartsContext.Provider value={value}>{children}</ChartsContext.Provider>;
}
