import type { ReactNode } from 'react';
import type { SortOrder } from '../../types';
import styles from './Table.module.css';

interface Column<T> {
    key: keyof T;
    title: string;
    render?: (row: T) => ReactNode;
    sortable?: boolean;
}

interface TableProps<T> {
    columns: Column<T>[];
    data: T[];
    rowKey: (row: T) => string | number;

    sortBy?: keyof T; // Текущее поле сортировки
    sortOrder?: SortOrder; // Направление сортировки
    onSort?: (key: keyof T) => void; // Обработчик нажатия на заголовок

    renderActions?: (row: T) => ReactNode; // Отображение кнопок действий
}

export default function Table<T>({
    columns,
    data,
    rowKey,
    sortBy,
    sortOrder,
    onSort,
    renderActions,
}: TableProps<T>) {
    return (
        <div className={styles.wrapper}>
            <table className={styles.table}>
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={String(col.key)}
                                scope="col"
                                aria-sort={
                                    sortBy === col.key && sortOrder
                                        ? sortOrder === 'asc'
                                            ? 'ascending'
                                            : 'descending'
                                        : undefined
                                }
                            >
                                {col.sortable && onSort ? (
                                    <button
                                        type="button"
                                        className={styles.sortButton}
                                        onClick={() => onSort(col.key)}
                                    >
                                        {col.title}

                                        {/*
                                            ↕ — доступна сортировка;
                                            ↑ — сортировка по возрастанию;
                                            ↓ — сортировка по убыванию.
                                        */}
                                        {sortBy === col.key && sortOrder
                                            ? sortOrder === 'asc'
                                                ? ' ↑'
                                                : ' ↓'
                                            : ' ↕'}
                                    </button>
                                ) : (
                                    col.title
                                )}
                            </th>
                        ))}

                        {renderActions && <th scope="col">Действия</th>}
                    </tr>
                </thead>
                <tbody>
                    {data.map((row) => (
                        <tr key={rowKey(row)}>
                            {columns.map((col) => (
                                <td key={String(col.key)}>
                                    {col.render
                                        ? col.render(row)
                                        : String(row[col.key] ?? '')}
                                </td>
                            ))}

                            {renderActions && (
                                <td>
                                    <div className={styles.actions}>
                                        {renderActions(row)}
                                    </div>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
