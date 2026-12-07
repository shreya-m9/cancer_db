import type { Metric } from './chartConfig';

/** How each metric's numbers are written, everywhere they appear (labels, tooltips, tables). */
export function formatMetric(metric: Metric, value: number | null | undefined): string {
  if (value === null || value === undefined) return '–';
  switch (metric) {
    case 'share':
    case 'rate':
      return `${Math.round(value * 1000) / 10}%`;
    case 'avg_age':
      return value.toFixed(1);
    case 'avg_stage':
      return value.toFixed(2);
    default:
      return value.toLocaleString();
  }
}
