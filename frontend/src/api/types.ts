// TypeScript mirrors of the backend's Pydantic schemas (app/schemas/*.py).
// If a schema changes there, update it here too.

/** app/schemas/filters.py: CaseFilters. Every field is optional. */
export interface CaseFilters {
  country?: string[];
  region?: string[];
  occupation?: string[];
  industry?: string[];
  hazard_type?: string[];
  cancer?: string[];
  gene?: string[];
  sex?: string[];
  stage?: number[];
  min_aqi?: number;
  max_aqi?: number;
  year_from?: number;
  year_to?: number;
}

/** The shape /cases and /genes return; useInfiniteList reads it for you. */
export interface Paged<T> {
  total: number;
  limit: number;
  offset: number;
  items: T[];
}

// ---- /api/cases ----
export interface Case {
  case_id: number;
  diagnosis_age: number;
  diagnosis_stage: number;
  diagnosis_year: number;
  sex: string;
  country: string;
  region: string;
  aqi: number;
  occupation: string;
  industry: string;
  cancer: string;
}

// ---- /api/genes ----
export interface GeneFilters {
  relationship?: string[];
  mutation_type?: string[];
}

export interface GeneLink {
  cancer: string;
  gene: string;
  chromosome: number;
  mutation_type: string;
  relationship: string;
}

// ---- /api/stats ----
export type GroupBy =
  | 'region' | 'country' | 'occupation' | 'industry' | 'cancer'
  | 'sex' | 'year' | 'stage' | 'aqi_level';

/** 'group' sorts by the group values themselves (e.g. years in order). */
export type SortBy = 'cases' | 'patients' | 'share' | 'avg_age' | 'avg_stage' | 'rate' | 'group';

export interface StatsParams {
  group_by: GroupBy[];
  rate_cancer?: string[];
  sort?: SortBy;
  order?: 'desc' | 'asc';
  limit?: number;
}

export interface StatsRow {
  group: Partial<Record<GroupBy, string | number>>;
  cases: number;
  patients: number;
  share: number;
  avg_age: number;
  avg_stage: number;
  rate_cases: number | null;
  rate: number | null;
}

export interface StatsResult {
  group_by: GroupBy[];
  rate_cancer: string[] | null;
  total_cases: number;
  items: StatsRow[];
}

// ---- /api/lookups ----
export interface Range {
  min: number | null;
  max: number | null;
}

export interface Lookups {
  countries: string[];
  regions: string[];
  occupations: string[];
  industries: string[];
  cancers: string[];
  sexes: string[];
  stages: number[];
  hazard_types: string[];
  genes: string[];
  mutation_types: string[];
  relationships: string[];
  years: Range;
  aqi: Range;
}
