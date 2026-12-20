import type { ReactNode } from 'react';
import styles from './Table.module.css';

interface Column<T> {
  key: keyof T;
  title: string;
  render?: (row: T) => ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string | number;
}

export default function Table<T>({ columns, data, rowKey }: TableProps<T>) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead><tr>{columns.map((col) => <th key={String(col.key)} scope="col">{col.title}</th>)}</tr></thead>
        <tbody>
          {data.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((col) => <td key={String(col.key)}>{col.render ? col.render(row) : String(row[col.key] ?? '')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
