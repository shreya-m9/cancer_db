import type { StatsRow } from '../api/types';
import { chartTypeFor, type ChartConfig } from '../charts/chartConfig';
import { displayValue } from '../charts/labels';
import { useFilters } from './useFilters';
import { useStats } from './useStats';

/** One drawable point: a readable label, the chosen metric's value, and the full stats row (for tooltips). */
export interface ChartPoint {
  label: string;
  value: number;
  row: StatsRow;
}

/**
 * Fetches the data for one user-built chart.
 *
 * Every chart follows the dashboard's global filters.
 *
 * Line charts are always sorted by their groups in ascending order (e.g. 2018 → 2023),
 * since a line must follow its x-axis. Other charts sort by the metric, biggest first by default.
 */
export function useChartData(chart: ChartConfig) {
  const { filters } = useFilters();
  const isLine = chartTypeFor(chart) === 'line';

  const result = useStats(filters, {
    group_by: chart.groupBy,
    rate_cancer: chart.metric === 'rate' ? chart.rateCancer : undefined,
    sort: isLine ? 'group' : chart.metric,
    order: isLine ? 'asc' : chart.order,
    limit: isLine ? 500 : chart.limit, // a line shows every year
  });

  return {
    ...result,
    /** Chart-ready points: a readable label per group, and the chosen metric's value. */
    points: (result.data?.items ?? []).map((row): ChartPoint => ({
      label: chart.groupBy.map((g) => displayValue(g, row.group[g])).join(' · '),
      value: row[chart.metric] ?? 0,
      row, // the full stats row, for tooltips
    })),
  };
}
