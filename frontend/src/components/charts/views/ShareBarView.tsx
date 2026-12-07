import { useState, type MouseEvent } from 'react';
import type { GroupBy } from '../../../api/types';
import { categoryOrder, colorSlot } from '../../../charts/categoryColors';
import type { Metric } from '../../../charts/chartConfig';
import { formatMetric } from '../../../charts/format';
import type { ChartPoint } from '../../../hooks/useChartData';
import { useLookups } from '../../../hooks/useLookups';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { ChartTooltip } from './ChartTooltip';
import styles from './ShareBarView.module.css';

// Series slot 4 (yellow) is too light for white text; every other slot takes white.
const DARK_TEXT_SLOTS = new Set([3]);
const MIN_SHARE_FOR_LABEL = 0.1; // parts narrower than this don't fit their % label

/**
 * One bar split into parts that add up to the whole: the part-to-whole chart,
 * used in place of a pie. Each value keeps a fixed color; the legend names every part.
 */
export function ShareBarView({ points, metric, groupBy }: { points: ChartPoint[]; metric: Metric; groupBy: GroupBy }) {
  const c = useThemeColors();
  const { data: lookups } = useLookups();
  const order = categoryOrder(groupBy, lookups);

  // Draw parts in their fixed category order, so the bar doesn't reshuffle when values change.
  const parts = [...points]
    .sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label))
    .filter((p) => p.value > 0);
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const pct = (p: ChartPoint) => `(${Math.round((p.value / total) * 100)}%)`;

  // Hovered part and the pointer position inside the chart, for the tooltip.
  const [hover, setHover] = useState<{ point: ChartPoint; x: number; y: number; flip: boolean }>();
  const track = (point: ChartPoint) => (e: MouseEvent) => {
    const box = e.currentTarget.closest(`.${styles.root}`)!.getBoundingClientRect();
    const x = e.clientX - box.left;
    setHover({ point, x, y: e.clientY - box.top, flip: x > box.width / 2 });
  };

  return (
    <div className={styles.root} onMouseLeave={() => setHover(undefined)}>
      <div className={styles.bar} role="img"
        aria-label={parts.map((p) => `${p.label}: ${formatMetric(metric, p.value)} (${Math.round((p.value / total) * 100)}%)`).join(', ')}>
        {parts.map((p) => {
          const slot = colorSlot(p.label, order);
          const share = p.value / total;
          return (
            <div key={p.label} className={styles.part} onMouseMove={track(p)}
              style={{
                flexGrow: p.value,
                flexBasis: 0,
                background: slot >= 0 ? c.series[slot] : c.axis,
                color: DARK_TEXT_SLOTS.has(slot) ? '#0b0b0b' : '#ffffff',
              }}>
              {share >= MIN_SHARE_FOR_LABEL && `${Math.round(share * 100)}%`}
            </div>
          );
        })}
      </div>
      <ul className={styles.legend}>
        {parts.map((p) => {
          const slot = colorSlot(p.label, order);
          return (
            <li key={p.label} className={styles.item} onMouseMove={track(p)}>
              <span className={styles.swatch} style={{ background: slot >= 0 ? c.series[slot] : c.axis }} />
              <span className={styles.name}>{p.label}</span>
              <span className={styles.value}>{formatMetric(metric, p.value)}</span>
            </li>
          );
        })}
      </ul>
      {hover && (
        <div className={styles.tooltip} style={{
          left: hover.x, top: hover.y,
          transform: `translate(${hover.flip ? 'calc(-100% - 12px)' : '12px'}, 12px)`,
        }}>
          <ChartTooltip point={hover.point} metric={metric} note={pct(hover.point)} />
        </div>
      )}
    </div>
  );
}
