import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { GroupBy } from '../../../api/types';
import { categoryOrder, colorSlot } from '../../../charts/categoryColors';
import { readableOn } from '../../../charts/contrast';
import type { Metric } from '../../../charts/chartConfig';
import { formatMetric } from '../../../charts/format';
import type { ChartPoint } from '../../../hooks/useChartData';
import { useLookups } from '../../../hooks/useLookups';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { ChartTooltip } from './ChartTooltip';
import styles from './PieView.module.css';

const SIZE = 240;
const MIN_SHARE_FOR_LABEL = 0.08; // slices thinner than this don't fit their % label
const RADIAN = Math.PI / 180;

/**
 * The part-to-whole chart: a pie of one field's values. Each value keeps a fixed colour
 * and a fixed place around the circle, so the slices don't reshuffle when filters change.
 * The legend names every slice with its %.
 */
export function PieView({ points, metric, groupBy }: { points: ChartPoint[]; metric: Metric; groupBy: GroupBy }) {
  const c = useThemeColors();
  const { data: lookups } = useLookups();
  const order = categoryOrder(groupBy, lookups);

  // Slices in their fixed category order, starting at 12 o'clock and going clockwise.
  const slices = [...points]
    .sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
    .filter((p) => p.value > 0);
  const total = slices.reduce((sum, p) => sum + p.value, 0);
  const share = (p: ChartPoint) => p.value / total;
  const pct = (p: ChartPoint) => `${Math.round(share(p) * 100)}%`;
  const fillFor = (p: ChartPoint) => {
    const slot = colorSlot(p.label, order);
    return slot >= 0 ? c.series[slot] : c.axis;
  };

  return (
    <div className={styles.root}>
      <div className={styles.pie} role="img"
        aria-label={slices.map((p) => `${p.label}: ${formatMetric(metric, p.value)} (${pct(p)})`).join(', ')}>
        <ResponsiveContainer width={SIZE} height={SIZE}>
          <PieChart accessibilityLayer={false}>
            <Pie data={slices} dataKey="value" nameKey="label" startAngle={90} endAngle={-270}
              outerRadius="100%" stroke={c.surface} strokeWidth={2} isAnimationActive={false} labelLine={false}
              // The % inside each wide-enough slice, in white or dark ink, whichever contrasts more with it.
              label={({ cx, cy, midAngle = 0, innerRadius, outerRadius, index }) => {
                const p = slices[index];
                if (!p || share(p) < MIN_SHARE_FOR_LABEL) return null;
                const r = innerRadius + (outerRadius - innerRadius) * 0.62;
                return (
                  <text x={cx + r * Math.cos(-midAngle * RADIAN)} y={cy + r * Math.sin(-midAngle * RADIAN)}
                    textAnchor="middle" dominantBaseline="central" fontSize={12} fontWeight={600}
                    fill={readableOn(fillFor(p), ['#ffffff', c.labelDark])} className="tabular">
                    {pct(p)}
                  </text>
                );
              }}>
              {slices.map((p) => <Cell key={p.label} fill={fillFor(p)} />)}
            </Pie>
            <Tooltip content={({ payload }) => {
              const point = payload?.[0]?.payload as ChartPoint | undefined;
              // Counts get their % alongside; a value that's already a % doesn't repeat it.
              return <ChartTooltip point={point} metric={metric} note={point && metric !== 'share' ? `(${pct(point)})` : undefined} />;
            }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <ul className={styles.legend}>
        {slices.map((p) => (
          <li key={p.label} className={styles.item}>
            <span className={styles.swatch} style={{ background: fillFor(p) }} aria-hidden="true" />
            <span className={styles.name}>{p.label}</span>
            <span className={styles.value}>{formatMetric(metric, p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
