import type { Metric } from '../../../charts/chartConfig';
import { formatMetric } from '../../../charts/format';
import type { ChartPoint } from '../../../hooks/useChartData';
import styles from './ChartTooltip.module.css';

/** Hover readout for one point: the value first, then what it is, then the counts behind it. */
export function ChartTooltip({ point, metric, note }: { point?: ChartPoint; metric: Metric; note?: string }) {
  if (!point) return null;
  const { row } = point;
  return (
    <div className={styles.tooltip}>
      <div className={styles.value}>{formatMetric(metric, point.value)}{note && <span className={styles.note}> {note}</span>}</div>
      <div className={styles.label}>{point.label}</div>
      <div className={styles.detail}>
        {metric === 'rate' && row.rate_cases !== null ? `${row.rate_cases} of ${row.cases} cases` : `${row.cases} cases · ${row.patients} patients`}
      </div>
    </div>
  );
}
