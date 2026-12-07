// What a user-built chart is, plus the options and labels the chart builder form needs.
import type { CaseFilters, GroupBy, StatsRow } from '../api/types';

/**
 * bar   - ranked horizontal bars (comparing groups)
 * share - one bar split into parts (part-to-whole; used instead of a pie, whose angles are hard to compare)
 * line  - change across an ordered field like year
 * table - the numbers themselves
 */
export type ChartType = 'bar' | 'share' | 'line' | 'table';

/** Fields with few enough values (<= 8) for each to get its own distinct color in a share bar. */
export const SHARE_GROUP_BYS: GroupBy[] = ['region', 'cancer', 'sex', 'stage', 'aqi_level'];

/** Fields with a natural order, where a line makes sense. */
export const LINE_GROUP_BYS: GroupBy[] = ['year', 'stage'];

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
  { value: 'bar', label: 'Bar: compare groups' },
  { value: 'share', label: 'Share: parts of a whole' },
  { value: 'line', label: 'Line: change over time' },
  { value: 'table', label: 'Table' },
];

// ---- Helpers ----

/** A blank chart to start the builder form from. */
export function newChart(overrides: Partial<ChartConfig> = {}): ChartConfig {
  return {
    id: crypto.randomUUID(),
    title: '', // empty means use autoTitle()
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
  if (c.groupBy.length < 1 || c.groupBy.length > 3) problems.push('Group by 1 to 3 fields.');
  if (new Set(c.groupBy).size !== c.groupBy.length) problems.push('Each group-by field can only be used once.');
  if (c.metric === 'rate' && !c.rateCancer?.length) problems.push('Pick which cancer to show the rate of.');
  if (c.type === 'share') {
    if (c.groupBy.length > 1 || !SHARE_GROUP_BYS.includes(c.groupBy[0]))
      problems.push('Share charts work for one field with few values: region, cancer type, sex, stage or pollution level.');
    if (!['cases', 'patients'].includes(c.metric))
      problems.push('Share charts need a count (cases or patients), since the parts must add up to a whole.');
  }
  if (c.type === 'line') {
    if (c.groupBy.length > 1 || !LINE_GROUP_BYS.includes(c.groupBy[0]))
      problems.push('Line charts need one ordered field: diagnosis year or cancer stage.');
  }
  if (c.limit < 1 || c.limit > 500) problems.push('Show between 1 and 500 groups.');
  return problems;
}

/** Charts a first-time visitor sees. They can edit or delete these. */
export function defaultCharts(): ChartConfig[] {
  return [
    newChart({ title: 'Cases by region', groupBy: ['region'] }),
    newChart({ title: 'Cancer types', type: 'share', groupBy: ['cancer'] }),
    newChart({ title: 'Cases over time', type: 'line', groupBy: ['year'], limit: 50 }),
    newChart({ title: 'Lung cancer rate by occupation', groupBy: ['occupation'], metric: 'rate', rateCancer: ['Lung'] }),
  ];
}

/** A title describing the chart's settings, used when the user doesn't type one. */
export function autoTitle(c: Pick<ChartConfig, 'metric' | 'groupBy' | 'rateCancer'>): string {
  const metric = c.metric === 'rate' && c.rateCancer?.length
    ? `${c.rateCancer.join(' / ')} rate`
    : METRIC_OPTIONS.find((m) => m.value === c.metric)?.label ?? c.metric;
  const groups = c.groupBy.map((g) => GROUP_BY_OPTIONS.find((o) => o.value === g)?.label.toLowerCase() ?? g);
  return `${metric} by ${groups.join(' and ')}`;
}
