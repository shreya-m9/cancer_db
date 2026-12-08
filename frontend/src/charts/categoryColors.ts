import type { GroupBy, Lookups } from '../api/types';
import { displayValue } from './labels';

// Must match the labels the backend gives aqi_level groups (app/repositories/stats_repo.py).
const AQI_LEVELS = ['High (AQI > 100)', 'Low (AQI <= 100)'];

/**
 * The fixed order of a field's values, used to give each value a permanent color slot.
 * Colors follow the value (Lung is always the same color), never its rank, so
 * changing filters never repaints the parts that remain.
 */
export function categoryOrder(groupBy: GroupBy, lookups: Lookups | undefined): string[] {
  if (groupBy === 'aqi_level') return AQI_LEVELS.map((l) => displayValue('aqi_level', l)); // matches chart labels
  if (!lookups) return [];
  switch (groupBy) {
    case 'region': return lookups.regions.map((r) => displayValue('region', r)); // matches chart labels
    case 'cancer': return lookups.cancers;
    case 'sex': return lookups.sexes;
    case 'stage': return lookups.stages.map(String);
    default: return [];
  }
}

/** Index into the series colors for a value; -1 if it has no fixed slot. */
export function colorSlot(value: string, order: string[]): number {
  const i = order.indexOf(value);
  return i >= 0 && i < 8 ? i : -1;
}
