// What a user-built chart is, plus the options and labels the chart builder form needs.
import type { CaseFilters, GroupBy, StatsRow } from '../api/types';

export type ChartType = 'bar' | 'pie' | 'line' | 'table';

/** The number each bar/slice/point shows: one of the numeric columns /api/stats returns. */
export type Metric = Extract<keyof StatsRow, 'cases' | 'patients' | 'share' | 'avg_age' | 'avg_stage' | 'rate'>;

export interface ChartConfig {
  id: string;
  title: string;
  type: ChartType;
  groupBy: GroupBy[];          // 1–3 fields; what the bars/slices are
  metric: Metric;
  rateCancer?: string[];       // required when metric is 'rate'
  order: 'desc' | 'asc';       // ignored for line charts, which always follow their x-axis
  limit: number;               // show the top N groups
  filters: CaseFilters;        // extra filters for this chart only, on top of the global ones
}

// ---- Labels for dropdowns in the builder form ----

export const GROUP_BY_OPTIONS: { value: GroupBy; label: string }[] = [
  { value: 'region', label: 'Region' },
  { value: 'country', label: 'Country' },
  { value: 'occupation', label: 'Occupation' },
  { value: 'industry', label: 'Industry' },
  { value: 'cancer', label: 'Cancer type' },
  { value: 'sex', label: 'Sex' },
  { value: 'year', label: 'Diagnosis year' },
  { value: 'stage', label: 'Cancer stage' },
  { value: 'aqi_level', label: 'Air pollution level' },
];

export const METRIC_OPTIONS: { value: Metric; label: string }[] = [
  { value: 'cases', label: 'Number of cases' },
  { value: 'patients', label: 'Number of patients' },
  { value: 'share', label: 'Share of all cases' },
  { value: 'avg_age', label: 'Average diagnosis age' },
  { value: 'avg_stage', label: 'Average cancer stage' },
  { value: 'rate', label: 'Rate of a cancer' },
];

export const CHART_TYPE_OPTIONS: { value: ChartType; label: string }[] = [
  { value: 'bar', label: 'Bar' },
  { value: 'pie', label: 'Pie' },
  { value: 'line', label: 'Line' },
  { value: 'table', label: 'Table' },
];

// ---- Helpers ----

/** A blank chart to start the builder form from. */
export function newChart(overrides: Partial<ChartConfig> = {}): ChartConfig {
  return {
    id: crypto.randomUUID(),
    title: 'New chart',
    type: 'bar',
    groupBy: ['region'],
    metric: 'cases',
    order: 'desc',
    limit: 10,
    filters: {},
    ...overrides,
  };
}

/** Reasons a chart can't be drawn as configured; empty means it's fine. Show these in the form. */
export function chartProblems(c: ChartConfig): string[] {
  const problems: string[] = [];
  if (!c.title.trim()) problems.push('Give the chart a title.');
  if (c.groupBy.length < 1 || c.groupBy.length > 3) problems.push('Group by 1 to 3 fields.');
  if (new Set(c.groupBy).size !== c.groupBy.length) problems.push('Each group-by field can only be used once.');
  if (c.metric === 'rate' && !c.rateCancer?.length) problems.push('Pick which cancer to show the rate of.');
  if (c.type === 'pie' && c.groupBy.length > 1) problems.push('Pie charts can only group by one field.');
  if (c.type === 'pie' && c.metric !== 'cases' && c.metric !== 'patients' && c.metric !== 'share')
    problems.push('Pie charts need a count (cases, patients or share), since slices must add up to a whole.');
  if (c.type === 'line' && c.groupBy.length > 1) problems.push('Line charts can only group by one field.');
  if (c.limit < 1 || c.limit > 500) problems.push('Show between 1 and 500 groups.');
  return problems;
}

/** Charts a first-time visitor sees. They can edit or delete these. */
export function defaultCharts(): ChartConfig[] {
  return [
    newChart({ title: 'Cases by region', groupBy: ['region'] }),
    newChart({ title: 'Cancer types', type: 'pie', groupBy: ['cancer'] }),
    newChart({ title: 'Cases over time', type: 'line', groupBy: ['year'], limit: 50 }),
    newChart({ title: 'Lung cancer rate by occupation', groupBy: ['occupation'], metric: 'rate', rateCancer: ['Lung'] }),
  ];
}
