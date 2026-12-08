import { useId, useState } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import styles from './SampleDataBadge.module.css';

/**
 * "Sample patient data": always visible in words next to a section title, so the caveat
 * survives a screenshot. Clicking it opens the full explanation.
 */
export function SampleDataBadge() {
  const [open, setOpen] = useState(false);
  const popoverId = useId();
  const dismiss = useDismiss<HTMLSpanElement>(open, () => setOpen(false));

  return (
    <span className={styles.root} ref={dismiss.ref} onKeyDown={dismiss.onKeyDown}>
      <button type="button" className={styles.badge} aria-expanded={open} aria-controls={popoverId}
        onClick={() => setOpen((o) => !o)}>
        <span className={styles.hole} aria-hidden="true" />
        Sample patient data
        <span className="visually-hidden">: about this data</span>
      </button>
      {open && (
        <div id={popoverId} className={styles.popover} role="region" aria-label="About this data">
          <p><strong>The patient records are generated sample data</strong>, so the patterns here are not real findings.</p>
          <p>Countries, cancers, occupations and genes come from real reference lists.</p>
          <p className={styles.muted}>The charts show how the database and filters work, not epidemiological results.</p>
        </div>
      )}
    </span>
  );
}
