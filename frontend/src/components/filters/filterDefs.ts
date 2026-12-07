import type { CaseFilters, Lookups } from '../../api/types';

/** The list filters, in display order, and which lookup list supplies each one's options. */
export const LIST_FILTERS = [
  { key: 'region', label: 'Region', options: 'regions' },
  { key: 'country', label: 'Country', options: 'countries' },
  { key: 'occupation', label: 'Occupation', options: 'occupations' },
  { key: 'industry', label: 'Industry', options: 'industries' },
  { key: 'hazard_type', label: 'Workplace hazard', options: 'hazard_types' },
  { key: 'cancer', label: 'Cancer type', options: 'cancers' },
  { key: 'gene', label: 'Gene', options: 'genes' },
  { key: 'sex', label: 'Sex', options: 'sexes' },
] as const satisfies readonly { key: keyof CaseFilters; label: string; options: keyof Lookups }[];

/** One active filter, ready to show as a chip. `keys` are the filters to clear when it's removed. */
export interface ActiveFilter {
  id: string;
  label: string;
  text: string;
  keys: (keyof CaseFilters)[];
}

function rangeText(lo?: number, hi?: number): string {
  if (lo !== undefined && hi !== undefined) return `${lo}–${hi}`;
  return lo !== undefined ? `${lo} or more` : `up to ${hi}`;
}

/** Turns the current filters into human-readable chips, e.g. "Cancer type: Lung, Breast". */
export function describeFilters(f: CaseFilters): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  for (const { key, label } of LIST_FILTERS) {
    const values = f[key];
    if (values?.length) out.push({ id: key, label, text: values.join(', '), keys: [key] });
  }
  if (f.stage?.length) out.push({ id: 'stage', label: 'Stage', text: f.stage.join(', '), keys: ['stage'] });
  if (f.min_aqi !== undefined || f.max_aqi !== undefined) {
    out.push({ id: 'aqi', label: 'AQI', text: rangeText(f.min_aqi, f.max_aqi), keys: ['min_aqi', 'max_aqi'] });
  }
  if (f.year_from !== undefined || f.year_to !== undefined) {
    out.push({ id: 'year', label: 'Year', text: rangeText(f.year_from, f.year_to), keys: ['year_from', 'year_to'] });
  }
  return out;
}
