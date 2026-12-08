// What a user-built chart is, plus the options and labels the chart builder form needs.
import type { GroupBy, StatsRow } from '../api/types';
import { AQI_CUTOFF_NOTE } from './labels';

/**
 * bar   - ranked horizontal bars (comparing groups)
 * share - a pie (part-to-whole: the slices add up to all matching cases)
 * line  - change across an ordered field like year
 */
export type ChartType = 'bar' | 'share' | 'line';

/** Fields with few enough values (<= 8) for each to get its own distinct colour in a pie. */
export const SHARE_GROUP_BYS: GroupBy[] = ['region', 'cancer', 'sex', 'stage', 'aqi_level'];


/** The number each bar/slice/point shows: one of the numeric columns /api/stats returns. */
export type Metric = Extract<keyof StatsRow, 'cases' | 'patients' | 'share' | 'avg_age' | 'avg_stage' | 'rate'>;

export interface ChartConfig {
  id: string;
  title: string;
  groupBy: GroupBy[];          // 1–3 fields to compare by; what the bars/slices are
  metric: Metric;
  rateCancer?: string[];       // required when metric is 'rate'
  order: 'desc' | 'asc';       // ignored for line charts, which always follow their x-axis
  limit: number;               // show the top N groups
}
// Charts always follow the page's filters; there are no per-chart filters.

// ---- Labels for dropdowns in the builder form ----

/** Grouped the same way as the page filters (where they live / work / the cancer / patient & time). */
export const GROUP_BY_OPTIONS: { value: GroupBy; label: string; group: string }[] = [
  { value: 'region', label: 'Region', group: 'Where they live' },
  { value: 'country', label: 'Country', group: 'Where they live' },
  { value: 'aqi_level', label: 'AQI level (high is over 100)', group: 'Where they live' },
  { value: 'occupation', label: 'Occupation', group: 'Where they work' },
  { value: 'industry', label: 'Industry', group: 'Where they work' },
  { value: 'cancer', label: 'Cancer type', group: 'The cancer' },
  { value: 'stage', label: 'Stage', group: 'The cancer' },
  { value: 'sex', label: 'Sex', group: 'Patient & time' },
  { value: 'year', label: 'Diagnosis year', group: 'Patient & time' },
];

/** What each bar measures: one word for the thing, and in brackets how it's counted. */
export const METRIC_OPTIONS: { value: Metric; label: string }[] = [
  { value: 'cases', label: 'Cases (count)' },
  { value: 'patients', label: 'Patients (count)' },
  { value: 'share', label: 'Cases (% of total)' },
  { value: 'avg_age', label: 'Age (average)' },
  { value: 'avg_stage', label: 'Stage (average)' },
  { value: 'rate', label: 'Cases of cancer type (% of group)' },
];

/** How each metric starts an automatic chart title ("Cases by region"). */
/** How a field reads mid-title, where the dropdown label would be wrong (keeps "AQI" in capitals, drops the cutoff). */
const TITLE_FIELDS: Partial<Record<GroupBy, string>> = { aqi_level: 'AQI level' };

const METRIC_TITLES: Record<Metric, string> = {
  cases: 'Cases',
  patients: 'Patients',
  share: '% of all cases',
  avg_age: 'Average age at diagnosis',
  avg_stage: 'Average stage',
  rate: '% of cases that are one cancer type',
};

// ---- Which chart draws which statistic ----

/** Most fields a chart can compare by at once ("Asia · Lung · Female"). */
export const MAX_COMPARE = 3;

/**
 * The chart that suits a statistic and what it's compared by. There's no chart-type
 * setting: the same choices always draw the same kind of chart.
 *   - Over diagnosis year alone → a line (change over time).
 *   - "% of all cases" across one field with few values → a pie
 *     (the parts add up to the whole, which is what a share means).
 *   - Everything else → bars, grouped under the first field when comparing by 2–3.
 */
export function chartTypeFor(c: Pick<ChartConfig, 'metric' | 'groupBy'>): ChartType {
  if (c.groupBy.length === 1 && c.groupBy[0] === 'year') return 'line';
  if (c.metric === 'share' && c.groupBy.length === 1 && SHARE_GROUP_BYS.includes(c.groupBy[0])) return 'share';
  return 'bar';
}

// ---- Helpers ----

/** A blank chart to start the builder form from. */
export function newChart(overrides: Partial<ChartConfig> = {}): ChartConfig {
  return {
    id: crypto.randomUUID(),
    title: '', // empty means use autoTitle()
    groupBy: ['region'],
    metric: 'cases',
    order: 'desc',
    limit: 10,
    ...overrides,
  };
}

/** Reasons a chart can't be drawn as configured; empty means it's fine. Show these in the form. */
export function chartProblems(c: ChartConfig): string[] {
  const problems: string[] = [];
  if (c.groupBy.length < 1) problems.push('Pick at least one thing to compare by.');
  if (c.groupBy.length > MAX_COMPARE) problems.push(`Compare by at most ${MAX_COMPARE} things at once.`);
  if (new Set(c.groupBy).size !== c.groupBy.length) problems.push('Each compare-by field can only be used once.');
  if (c.metric === 'rate' && !c.rateCancer?.length) problems.push('Pick which cancer type to show the share of.');
  if (c.limit < 1 || c.limit > 500) problems.push('Show between 1 and 500 groups.');
  return problems;
}

/** Charts a first-time visitor sees. They can edit or delete these. */
export function defaultCharts(): ChartConfig[] {
  return [
    newChart({ title: 'Cases by region', groupBy: ['region'] }),
    newChart({ title: 'Cancer types', metric: 'share', groupBy: ['cancer'] }),   // draws as a pie
    newChart({ title: 'Cases over time', groupBy: ['year'] }),                    // draws as a line
    // A count, not a rate: on sample data this small, rates for most groups rest on 1–4 cases.
    newChart({ title: 'Cases by industry', groupBy: ['industry'] }),
  ];
}

/** A title describing the chart's settings, used when the user doesn't type one. */
export function autoTitle(c: Pick<ChartConfig, 'metric' | 'groupBy' | 'rateCancer'>): string {
  const groups = c.groupBy.map((g) => TITLE_FIELDS[g] ?? GROUP_BY_OPTIONS.find((o) => o.value === g)?.label.toLowerCase() ?? g);
  // "region, country and sex"
  const list = groups.length > 1 ? `${groups.slice(0, -1).join(', ')} and ${groups[groups.length - 1]}` : groups[0];
  // "% of cases that are Lung, by occupation": within each group, not per population.
  // The AQI cutoff is stated once here, so the bars can just say High and Low.
  const note = c.groupBy.includes('aqi_level') ? ` (${AQI_CUTOFF_NOTE})` : '';
  if (c.metric === 'rate' && c.rateCancer?.length)
    return `% of cases that are ${c.rateCancer.map((n) => n.toLowerCase()).join(' or ')}, by ${list}${note}`;
  const metric = METRIC_TITLES[c.metric];
  return `${metric} by ${list}${note}`;
}
