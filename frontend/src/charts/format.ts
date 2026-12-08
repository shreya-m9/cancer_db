import type { Metric } from './chartConfig';

/** Axis settings shared by the chart views: proportions run 0–100%, counts use whole numbers. */
export function valueAxis(metric: Metric) {
  const proportion = metric === 'rate' || metric === 'share';
  return proportion
    ? { domain: [0, 1] as [number, number], ticks: [0, 0.25, 0.5, 0.75, 1], allowDecimals: true }
    : { allowDecimals: metric !== 'cases' && metric !== 'patients' };
}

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
