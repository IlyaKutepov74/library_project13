import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

import Table from '../components/ui/Table';
import Button from '../components/ui/Button';
import Loader from '../components/Loader';
import Message from '../components/Message';

import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';

import {
    getAuthorsPage,
    deleteAuthor,
} from '../services/catalog';

import { getErrorMessage } from '../utils/error';

import type {
    Author,
    AuthorListParams,
    Page,
    SortOrder,
} from '../types';

const PAGE_SIZE = 10;

const DEFAULT_FILTERS = {
    search: '',
    birth_year_from: '',
    birth_year_to: '',
};

function Authors() {
    // ===== Состояния =====
    const { isAuthenticated } = useAuth();
    const { notify } = useNotification();

    const [data, setData] = useState<Page<Author> | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [filters, setFilters] = useState(DEFAULT_FILTERS);

    const [appliedFilters, setAppliedFilters] =
        useState(DEFAULT_FILTERS);

    const [page, setPage] = useState(1);

    const [sortBy, setSortBy] = useState<
        NonNullable<AuthorListParams['sort_by']>
    >('full_name');

    const [sortOrder, setSortOrder] =
        useState<SortOrder>('asc');

    const [deletingId, setDeletingId] =
        useState<number | null>(null);

    const [refreshVersion, setRefreshVersion] = useState(0);

    // ===== Загрузка авторов =====
    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');

        const params: AuthorListParams = {
            page,
            per_page: PAGE_SIZE,
            sort_by: sortBy,
            sort_order: sortOrder,

            search: appliedFilters.search.trim() || undefined,

            birth_year_from: appliedFilters.birth_year_from
                ? Number(appliedFilters.birth_year_from)
                : undefined,

            birth_year_to: appliedFilters.birth_year_to
                ? Number(appliedFilters.birth_year_to)
                : undefined,
        };

        getAuthorsPage(params)
            .then((result) => {
                if (!active) return;

                if (page > Math.max(1, result.total_pages)) {
                    setPage(Math.max(1, result.total_pages));
                    return;
                }

                setData(result);
                notify(
                    `Найдено авторов: ${result.total}`,
                    'info'
                );
            })
            .catch((err) => {
                if (!active) return;

                setData(null);

                const message = getErrorMessage(
                    err,
                    'Не удалось загрузить авторов'
                );

                setError(message);
                notify(message, 'error');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [
        page,
        sortBy,
        sortOrder,
        appliedFilters,
        refreshVersion,
        notify,
    ]);

    // ===== Обработка фильтрации и поиска =====
    const handleFilterSubmit = (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        const { birth_year_from, birth_year_to } = filters;

        if (
            birth_year_from &&
            birth_year_to &&
            Number(birth_year_from) > Number(birth_year_to)
        ) {
            setError(
                'Начальный год не может быть больше конечного'
            );
            return;
        }

        setError('');
        setPage(1);
        setAppliedFilters({ ...filters });
    };

    const resetFilters = () => {
        setFilters({ ...DEFAULT_FILTERS });
        setAppliedFilters({ ...DEFAULT_FILTERS });
        setSortBy('full_name');
        setSortOrder('asc');
        setPage(1);
        setError('');
    };

    // Обработка сортировки
    const handleSort = (key: keyof Author) => {
        if (
            key !== 'id' &&
            key !== 'full_name' &&
            key !== 'birth_year'
        ) {
            return;
        }

        const order: SortOrder =
            sortBy === key && sortOrder === 'asc'
                ? 'desc'
                : 'asc';

        setSortBy(key);
        setSortOrder(order);
        setPage(1);
    };

    // ===== Удаление автора с подтверждением =====
    const handleDelete = async (author: Author) => {
        const confirmed = window.confirm(
            `Вы действительно хотите удалить автора «${author.full_name}»?`
        );

        if (!confirmed) return;

        setDeletingId(author.id);
        setError('');

        try {
            await deleteAuthor(author.id);
            notify(
                `Автор «${author.full_name}» успешно удалён`,
                'success'
            );

            if (data?.items.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
            } else {
                setRefreshVersion((prev) => prev + 1);
            }
        } catch (err) {
            notify(
                getErrorMessage(err, 'Не удалось удалить автора'),
                'error'
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="authors-page">
            <div className="page-head">
                <h1>Авторы</h1>

                {isAuthenticated && (
                    <Link
                        to="/authors/new"
                        className="btn btn--primary"
                    >
                        + Добавить автора
                    </Link>
                )}
            </div>

            <form
                className="filters card"
                onSubmit={handleFilterSubmit}
            >
                <input
                    className="filters__search"
                    placeholder="Поиск по ФИО или биографии..."
                    value={filters.search}
                    onChange={(event) =>
                        setFilters((prev) => ({
                            ...prev,
                            search: event.target.value,
                        }))
                    }
                />

                <input
                    type="number"
                    min="0"
                    placeholder="Год рождения от"
                    aria-label="Год рождения от"
                    value={filters.birth_year_from}
                    onChange={(event) =>
                        setFilters((prev) => ({
                            ...prev,
                            birth_year_from: event.target.value,
                        }))
                    }
                />

                <input
                    type="number"
                    min="0"
                    placeholder="Год рождения до"
                    aria-label="Год рождения до"
                    value={filters.birth_year_to}
                    onChange={(event) =>
                        setFilters((prev) => ({
                            ...prev,
                            birth_year_to: event.target.value,
                        }))
                    }
                />

                <Button type="submit">
                    Найти
                </Button>

                <Button
                    variant="secondary"
                    onClick={resetFilters}
                >
                    Сбросить
                </Button>
            </form>

            <Message type="error">{error}</Message>

            {loading ? (
                <Loader />
            ) : data ? (
                <>
                    <p>Найдено авторов: {data.total}</p>

                    {data.items.length === 0 ? (
                        <p className="empty">
                            Авторы не найдены.
                        </p>
                    ) : (
                        <Table<Author>
                            data={data.items}
                            rowKey={(author) => author.id}
                            sortBy={sortBy}
                            sortOrder={sortOrder}
                            onSort={handleSort}
                            columns={[
                                {
                                    key: 'id',
                                    title: 'ID',
                                    sortable: true,
                                },
                                {
                                    key: 'full_name',
                                    title: 'ФИО',
                                    sortable: true,
                                },
                                {
                                    key: 'birth_year',
                                    title: 'Год рождения',
                                    sortable: true,
                                    render: (author) =>
                                        author.birth_year ?? '—',
                                },
                                {
                                    key: 'bio',
                                    title: 'Биография',
                                    render: (author) =>
                                        author.bio
                                            ? author.bio.length > 100
                                                ? `${author.bio.slice(0, 100)}...`
                                                : author.bio
                                            : '—',
                                },
                            ]}
                            renderActions={
                                isAuthenticated
                                    ? (author) => (
                                        <>
                                            <Link
                                                to={`/authors/${author.id}/edit`}
                                                className="btn btn--ghost"
                                            >
                                                Редактировать
                                            </Link>

                                            <Button
                                                variant="secondary"
                                                disabled={deletingId !== null}
                                                onClick={() => handleDelete(author)}
                                            >
                                                {deletingId === author.id
                                                    ? 'Удаление...'
                                                    : 'Удалить'}
                                            </Button>
                                        </>
                                    )
                                    : undefined
                            }
                        />
                    )}

                    <div className="pagination">
                        <Button
                            variant="secondary"
                            disabled={page <= 1 || deletingId !== null}
                            onClick={() => setPage((prev) => prev - 1)}
                        >
                            ← Назад
                        </Button>

                        <span>
                            Страница {page} из {Math.max(1, data.total_pages)}
                        </span>

                        <Button
                            variant="secondary"
                            disabled={
                                page >= data.total_pages ||
                                deletingId !== null
                            }
                            onClick={() => setPage((prev) => prev + 1)}
                        >
                            Вперёд →
                        </Button>
                    </div>
                </>
            ) : null}
        </div>
    );
}

export default Authors;

