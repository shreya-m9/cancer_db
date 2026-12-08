import type { CaseFilters, Lookups } from '../../api/types';
import type { IconName } from '../ui/Icon';
import { displayValue } from '../../charts/labels';

type ListKey = 'region' | 'country' | 'occupation' | 'industry' | 'hazard_type' | 'cancer' | 'gene' | 'sex';

/**
 * One global filter. `chips` lists are short enough to show every option inline;
 * `select` lists open a dropdown (with search when long).
 */
export type FilterDef =
  | { id: ListKey; kind: 'list'; label: string; options: keyof Lookups; control: 'select' | 'chips' }
  | { id: 'stage'; kind: 'stage'; label: string }
  | {
      id: 'aqi' | 'year'; kind: 'range'; label: string; chipLabel: string;
      lo: 'min_aqi' | 'year_from'; hi: 'max_aqi' | 'year_to'; bounds: 'aqi' | 'years';
    };

export interface FilterGroup {
  id: string;
  title: string;
  icon: IconName;
  filters: FilterDef[];
}

/**
 * The global filters, grouped by the question the dashboard asks:
 * where people live, where they work, and the cancers they get.
 * The filter menu and the active-filter chips both follow this order.
 */
export const FILTER_GROUPS: FilterGroup[] = [
  {
    id: 'live',
    title: 'Where they live',
    icon: 'pin',
    filters: [
      { id: 'region', kind: 'list', label: 'Region', options: 'regions', control: 'select' },
      { id: 'country', kind: 'list', label: 'Country', options: 'countries', control: 'select' },
      { id: 'aqi', kind: 'range', label: 'Air quality (AQI)', chipLabel: 'AQI', lo: 'min_aqi', hi: 'max_aqi', bounds: 'aqi' },
    ],
  },
  {
    id: 'work',
    title: 'Where they work',
    icon: 'briefcase',
    filters: [
      { id: 'occupation', kind: 'list', label: 'Occupation', options: 'occupations', control: 'select' },
      { id: 'industry', kind: 'list', label: 'Industry', options: 'industries', control: 'select' },
      { id: 'hazard_type', kind: 'list', label: 'Workplace hazard', options: 'hazard_types', control: 'chips' },
    ],
  },
  {
    id: 'cancer',
    title: 'The cancer',
    icon: 'cell',
    filters: [
      { id: 'cancer', kind: 'list', label: 'Cancer type', options: 'cancers', control: 'select' },
      { id: 'stage', kind: 'stage', label: 'Stage' },
      { id: 'gene', kind: 'list', label: 'Gene', options: 'genes', control: 'select' },
    ],
  },
  {
    id: 'patient',
    title: 'Patient & time',
    icon: 'person',
    filters: [
      { id: 'sex', kind: 'list', label: 'Sex', options: 'sexes', control: 'chips' },
      { id: 'year', kind: 'range', label: 'Diagnosis year', chipLabel: 'Year', lo: 'year_from', hi: 'year_to', bounds: 'years' },
    ],
  },
];

/** The filter keys one definition controls (a range controls two). */
export function defKeys(def: FilterDef): (keyof CaseFilters)[] {
  return def.kind === 'range' ? [def.lo, def.hi] : [def.id];
}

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

/** Turns the current filters into human-readable chips, e.g. "Cancer type: Lung, Breast", in menu order. */
export function describeFilters(f: CaseFilters): ActiveFilter[] {
  const out: ActiveFilter[] = [];
  for (const def of FILTER_GROUPS.flatMap((g) => g.filters)) {
    if (def.kind === 'list') {
      const values = f[def.id];
      if (values?.length) out.push({ id: def.id, label: def.label, text: values.map((v) => displayValue(def.id, v)).join(', '), keys: [def.id] });
    } else if (def.kind === 'stage') {
      if (f.stage?.length) out.push({ id: 'stage', label: def.label, text: f.stage.join(', '), keys: ['stage'] });
    } else {
      const lo = f[def.lo];
      const hi = f[def.hi];
      if (lo !== undefined || hi !== undefined) {
        out.push({ id: def.id, label: def.chipLabel, text: rangeText(lo, hi), keys: [def.lo, def.hi] });
      }
    }
  }
  return out;
}
