import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import Table from '../components/ui/Table';

test('таблица вызывает обработчик сортировки', async () => {
    const onSort = vi.fn();

    render(
        <Table
            data={[{ id: 1, title: 'Атлас' }]}
            rowKey={(row) => row.id}
            columns={[
                {
                    key: 'title',
                    title: 'Название',
                    sortable: true,
                },
            ]}
            sortBy="title"
            sortOrder="asc"
            onSort={onSort}
        />
    );

    await userEvent.click(
        screen.getByRole('button', { name: /Название/ })
    );

    expect(onSort).toHaveBeenCalledWith('title');
});

test('таблица отображает кнопки действий', () => {
    render(
        <Table
            data={[{ id: 1, title: 'Атлас' }]}
            rowKey={(row) => row.id}
            columns={[
                { key: 'title', title: 'Название' },
            ]}
            renderActions={() => (
                <>
                    <button>Редактировать</button>
                    <button>Удалить</button>
                </>
            )}
        />
    );

    expect(
        screen.getByRole('button', { name: 'Редактировать' })
    ).toBeInTheDocument();

    expect(
        screen.getByRole('button', { name: 'Удалить' })
    ).toBeInTheDocument();
});
