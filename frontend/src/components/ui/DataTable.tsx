import type { ReactNode } from 'react';
import { useInfiniteScroll } from '../../hooks/useInfiniteScroll';
import styles from './DataTable.module.css';

export interface Column<T> {
  header: string;
  /** What to show in the cell. */
  render: (row: T) => ReactNode;
  /** Lines up the column's digits (every column is left-aligned with its header). */
  numeric?: boolean;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string | number;
  /** Fixed height; the table scrolls inside it. */
  maxHeight?: number;
  /** For infinite scroll: called near the bottom. Leave out for a plain table. */
  onReachEnd?: () => void;
  isLoadingMore?: boolean;
  /** Total rows that exist (not just loaded), for the "x of y" footer. */
  total?: number;
  caption?: string;
}

/** A scrollable table with a sticky header. Pass `onReachEnd` to load more rows as the user scrolls. */
export function DataTable<T>({ columns, rows, rowKey, maxHeight = 360, onReachEnd, isLoadingMore, total, caption }: DataTableProps<T>) {
  const bottomRef = useInfiniteScroll(onReachEnd ?? (() => {}), rows.length);

  return (
    <>
      <div className={styles.scroll} style={{ maxHeight }}>
        <table className={styles.table}>
          {caption && <caption className="visually-hidden">{caption}</caption>}
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.header} scope="col" className={c.numeric ? styles.numeric : undefined}>{c.header}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((c) => (
                  <td key={c.header} className={c.numeric ? styles.numeric : undefined}>{c.render(row)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {onReachEnd && <div ref={bottomRef} aria-hidden="true" />}
      </div>
      {total !== undefined && (rows.length < total || isLoadingMore) && (
        <div className={styles.footer}>
          <span className="tabular">Showing {rows.length} of {total}</span>
          {isLoadingMore && <span>Loading more…</span>}
        </div>
      )}
    </>
  );
}
