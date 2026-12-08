import { useState } from 'react';
import {
  autoTitle, chartProblems, chartTypeFor, GROUP_BY_OPTIONS, MAX_COMPARE, METRIC_OPTIONS, newChart, type ChartConfig,
} from '../../charts/chartConfig';
import { useLookups } from '../../hooks/useLookups';
import { Button } from '../ui/Button';
import { TextInput } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { MultiSelect } from '../ui/MultiSelect';
import { Select } from '../ui/Select';
import styles from './ChartBuilder.module.css';

interface ChartBuilderProps {
  /** The chart to edit, or undefined to create a new one. */
  initial?: ChartConfig;
  onSave: (chart: ChartConfig) => void;
  onClose: () => void;
}

/**
 * The "add / edit chart" form, in a modal. Charts follow the page filters, so the form only
 * asks what to show and what to compare by; the kind of chart follows from those (chartTypeFor).
 */
export function ChartBuilder({ initial, onSave, onClose }: ChartBuilderProps) {
  const [draft, setDraft] = useState<ChartConfig>(() => initial ?? newChart());
  const { data: lookups } = useLookups();
  const set = <K extends keyof ChartConfig>(key: K, value: ChartConfig[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const problems = chartProblems(draft);
  const compare = GROUP_BY_OPTIONS.map(({ value, label }) => ({ value, label }));
  // The chart type follows from these choices (see chartTypeFor); lines show every year, so no limit or order.
  const isLine = chartTypeFor(draft) === 'line';

  const save = () => {
    onSave(draft);
    onClose();
  };

  return (
    <Modal open title={initial ? 'Edit chart' : 'Add a chart'} onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="primary" disabled={problems.length > 0} onClick={save}>
            {initial ? 'Save changes' : 'Add chart'}
          </Button>
        </>
      }>
      <form className={styles.form} onSubmit={(e) => { e.preventDefault(); if (!problems.length) save(); }}>
        <TextInput label="Title" value={draft.title} placeholder={autoTitle(draft)}
          onChange={(e) => set('title', e.target.value)} />

        <div className={`${styles.row} ${styles.showRow}`}>
          <Select label="Show" value={draft.metric} options={METRIC_OPTIONS} onChange={(v) => set('metric', v)} />
          <MultiSelect label="Compare by" options={compare} placeholder="Pick at least one" searchable={false}
            max={MAX_COMPARE} hint={`Up to ${MAX_COMPARE}`}
            value={draft.groupBy} onChange={(v) => set('groupBy', v)} />
        </div>

        {draft.metric === 'rate' && (
          <MultiSelect label="Which cancer type?" options={lookups?.cancers ?? []} placeholder="Pick a cancer type"
            value={draft.rateCancer ?? []} onChange={(v) => set('rateCancer', v)} />
        )}


        {!isLine && (
          <div className={styles.row}>
            <TextInput label="Number of groups to show" type="number" min={1} max={500} value={draft.limit}
              onChange={(e) => set('limit', Number(e.target.value))} />
            <Select label="Order" value={draft.order}
              options={[{ value: 'desc', label: 'Highest first' }, { value: 'asc', label: 'Lowest first' }]}
              onChange={(v) => set('order', v)} />
          </div>
        )}

        {problems.length > 0 && (
          <ul className={styles.problems} role="status">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
      </form>
    </Modal>
  );
}
