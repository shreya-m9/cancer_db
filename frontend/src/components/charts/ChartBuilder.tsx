import { useState } from 'react';
import type { GroupBy } from '../../api/types';
import {
  autoTitle, chartProblems, CHART_TYPE_OPTIONS, GROUP_BY_OPTIONS, METRIC_OPTIONS, newChart, type ChartConfig,
} from '../../charts/chartConfig';
import { useLookups } from '../../hooks/useLookups';
import { Button } from '../ui/Button';
import { Select, TextInput } from '../ui/Field';
import { Modal } from '../ui/Modal';
import { MultiSelect } from '../ui/MultiSelect';
import styles from './ChartBuilder.module.css';

const NONE = '' as const;

interface ChartBuilderProps {
  /** The chart to edit, or undefined to create a new one. */
  initial?: ChartConfig;
  onSave: (chart: ChartConfig) => void;
  onClose: () => void;
}

/** The "add / edit chart" form, in a modal. Save stays disabled until the settings make sense. */
export function ChartBuilder({ initial, onSave, onClose }: ChartBuilderProps) {
  const [draft, setDraft] = useState<ChartConfig>(() => initial ?? newChart());
  const { data: lookups } = useLookups();
  const set = <K extends keyof ChartConfig>(key: K, value: ChartConfig[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setChartFilter = (key: 'cancer' | 'region' | 'occupation' | 'sex', value: string[]) =>
    setDraft((d) => {
      const filters = { ...d.filters };
      if (value.length) filters[key] = value;
      else delete filters[key];
      return { ...d, filters };
    });

  const [first, second] = draft.groupBy;
  const problems = chartProblems(draft);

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
          hint="Leave blank to name it from its settings." onChange={(e) => set('title', e.target.value)} />

        <div className={styles.row}>
          <Select label="Show" value={draft.metric} options={METRIC_OPTIONS} onChange={(v) => set('metric', v)} />
          <Select label="Chart type" value={draft.type} options={CHART_TYPE_OPTIONS} onChange={(v) => set('type', v)} />
        </div>

        {draft.metric === 'rate' && (
          <MultiSelect label="Rate of which cancer?" options={lookups?.cancers ?? []} placeholder="Pick a cancer"
            value={draft.rateCancer ?? []} onChange={(v) => set('rateCancer', v)} />
        )}

        <div className={styles.row}>
          <Select label="Group by" value={first} options={GROUP_BY_OPTIONS}
            onChange={(v) => set('groupBy', second ? [v, second] : [v])} />
          <Select<GroupBy | typeof NONE> label="Then by (optional)" value={second ?? NONE}
            options={[{ value: NONE, label: 'Nothing' }, ...GROUP_BY_OPTIONS.filter((o) => o.value !== first)]}
            onChange={(v) => set('groupBy', v ? [first, v] : [first])} />
        </div>

        {draft.type !== 'line' && (
          <div className={styles.row}>
            <TextInput label="Show the top" type="number" min={1} max={500} value={draft.limit}
              hint="groups" onChange={(e) => set('limit', Number(e.target.value))} />
            <Select label="Order" value={draft.order}
              options={[{ value: 'desc', label: 'Highest first' }, { value: 'asc', label: 'Lowest first' }]}
              onChange={(v) => set('order', v)} />
          </div>
        )}

        <div className={styles.section}>
          <div>
            <h3 className={styles.sectionTitle}>Only for this chart</h3>
            <p className={styles.sectionHint}>Applied on top of the page filters. Leave blank to follow them.</p>
          </div>
          <div className={styles.row}>
            <MultiSelect label="Cancer type" options={lookups?.cancers ?? []} value={draft.filters.cancer ?? []}
              onChange={(v) => setChartFilter('cancer', v)} />
            <MultiSelect label="Region" options={lookups?.regions ?? []} value={draft.filters.region ?? []}
              onChange={(v) => setChartFilter('region', v)} />
            <MultiSelect label="Occupation" options={lookups?.occupations ?? []} value={draft.filters.occupation ?? []}
              onChange={(v) => setChartFilter('occupation', v)} />
            <MultiSelect label="Sex" options={lookups?.sexes ?? []} value={draft.filters.sex ?? []}
              onChange={(v) => setChartFilter('sex', v)} />
          </div>
        </div>

        {problems.length > 0 && (
          <ul className={styles.problems} role="status">
            {problems.map((p) => <li key={p}>{p}</li>)}
          </ul>
        )}
      </form>
    </Modal>
  );
}
