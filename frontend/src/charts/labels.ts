// How raw values from the API are written on screen. The API (and the filters it takes)
// keep the raw values; only what people read is reformatted.

/** Region names arrive in capitals with abbreviations ("LATIN AMER. & CARIB"). */
const REGION_NAMES: Record<string, string> = {
  'LATIN AMER. & CARIB': 'Latin America & Caribbean',
};

/** The backend's AQI groups name their cutoff; charts say it once (in the title) instead. */
const AQI_LEVEL_NAMES: Record<string, string> = {
  'High (AQI > 100)': 'High',
  'Low (AQI <= 100)': 'Low',
};
export const AQI_CUTOFF_NOTE = 'high AQI is over 100';

/** "SUB-SAHARAN AFRICA" → "Sub-Saharan Africa". */
const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu, (_, before, letter) => before + letter.toUpperCase());

/** The on-screen form of a value of `field`, e.g. a region's normal-case name. */
export function displayValue(field: string, value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '–';
  const v = String(value);
  if (field === 'region') return REGION_NAMES[v] ?? titleCase(v);
  if (field === 'aqi_level') return AQI_LEVEL_NAMES[v] ?? v;
  if (field === 'mutation_type') return v.charAt(0).toUpperCase() + v.slice(1); // "single nucleotide variant"
  return v;
}
