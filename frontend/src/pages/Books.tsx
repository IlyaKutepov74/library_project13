import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';

import { Link } from 'react-router-dom';
import BookForm from '../components/BookForm';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';

import BookCard from '../components/BookCard';
import Loader from '../components/Loader';
import Message from '../components/Message';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { getAuthors, getCategories, getGenres } from '../services/catalog';
import { getBooksPage, deleteBook } from '../services/books';
import { getErrorMessage } from '../utils/error';
import type {
    Author,
    Book,
    Category,
    Genre,
    BookListParams,
    SortOrder,
} from '../types';

interface Filters {
    search: string;
    title: string;
    author_id: string;
    category_id: string;
    genre_id: string;
    pub_year: string;
    pub_year_from: string;
    pub_year_to: string;
    sort_by: NonNullable<BookListParams['sort_by']>;
    sort_order: SortOrder;
}

interface AddBookFormProps {
    authors: Author[];
    onCreated: () => void;
}

const PAGE_SIZE = 12;

const DEFAULT_FILTERS: Filters = {
    search: '',
    title: '',
    author_id: '',
    category_id: '',
    genre_id: '',
    pub_year: '',
    pub_year_from: '',
    pub_year_to: '',
    sort_by: 'id',
    sort_order: 'asc',
};

function Books() {
    const { isAuthenticated } = useAuth();
    const { notify } = useNotification();

    const [tableView, setTableView] = useState(false);
    const [books, setBooks] = useState<Book[]>([]);
    const [authors, setAuthors] = useState<Author[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [genres, setGenres] = useState<Genre[] | null>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
    const [appliedFilters, setAppliedFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
    // В backend параметр 'page' принимает значения с единицы.
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [refreshVersion, setRefreshVersion] = useState(0);

    const authorsById = useMemo(() => {
        const map: Record<number, string> = {};
        authors.forEach((author) => {
            map[author.id] = author.full_name;
        });
        return map;
    }, [authors]);

    useEffect(() => {
        let active = true;

        setLoading(true);
        setError('');

        const params: BookListParams = {
            page,
            per_page: PAGE_SIZE,
            sort_by: appliedFilters.sort_by,
            sort_order: appliedFilters.sort_order,
            search: appliedFilters.search.trim() || undefined,
            title: appliedFilters.title.trim() || undefined,
            author_id: appliedFilters.author_id
                ? Number(appliedFilters.author_id)
                : undefined,
            category_id: appliedFilters.category_id
                ? Number(appliedFilters.category_id)
                : undefined,
            genre_id: appliedFilters.genre_id
                ? Number(appliedFilters.genre_id)
                : undefined,
            pub_year: appliedFilters.pub_year
                ? Number(appliedFilters.pub_year)
                : undefined,
            pub_year_from: appliedFilters.pub_year_from
                ? Number(appliedFilters.pub_year_from)
                : undefined,
            pub_year_to: appliedFilters.pub_year_to
                ? Number(appliedFilters.pub_year_to)
                : undefined,
        };

        getBooksPage(params)
            .then((data) => {
                if (!active) return;

                if (page > Math.max(1, data.total_pages)) {
                    setPage(Math.max(1, data.total_pages));
                    return;
                }

                setBooks(data.items);
                setTotalPages(data.total_pages);
                setTotal(data.total);
                notify(`Найдено книг: ${data.total}`, 'info');
            })
            .catch((err) => {
                if (!active) return;

                setBooks([]);
                setTotal(0);
                setTotalPages(0);
                const message = getErrorMessage(
                    err,
                    'Не удалось загрузить книги'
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
    }, [appliedFilters, page, refreshVersion, notify]);

    useEffect(() => {
        getAuthors({ limit: 100 })
            .then(setAuthors)
            .catch(() => setAuthors([]));

        getCategories()
            .then(setCategories)
            .catch(() => setCategories([]));

        getGenres()
            .then(setGenres)
            .catch(() => setGenres(null));
    }, []);

    const handleFilterChange = (
        event: ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = event.target;
        setFilters((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleFilterSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const { pub_year_from, pub_year_to } = filters;

        if (
            pub_year_from !== '' &&
            pub_year_to !== '' &&
            Number(pub_year_from) > Number(pub_year_to)
        ) {
            setError('Начальный год не может быть больше конечного');
            return;
        }

        setPage(1);
        setAppliedFilters({ ...filters });
    };

    const resetFilters = () => {
        setFilters({ ...DEFAULT_FILTERS });
        setAppliedFilters({ ...DEFAULT_FILTERS });
        setPage(1);
    };

    {/*
        - Первое нажатие на новую колонку включает сортировку по возрастанию.
        - Повторное нажатие меняет направление.
        - При изменении сортировки открывается первая страница.
        - Применённые фильтры сохраняются.
    */}
    const handleSort = (key: keyof Book) => {
        if (
            key !== 'id' &&
            key !== 'title' &&
            key !== 'pub_year'
        ) {
            return;
        }

        const order: SortOrder =
            appliedFilters.sort_by === key &&
                appliedFilters.sort_order === 'asc'
                ? 'desc'
                : 'asc';

        setFilters((prev) => ({
            ...prev,
            sort_by: key,
            sort_order: order,
        }));

        setAppliedFilters((prev) => ({
            ...prev,
            sort_by: key,
            sort_order: order,
        }));

        setPage(1);
    };

    const handleDelete = async (book: Book) => {
        const confirmed = window.confirm(
            `Вы действительно хотите удалить книу «${book.title}»?`
        );

        if (!confirmed) return;

        setDeletingId(book.id);
        setError('');

        try {
            await deleteBook(book.id);
            notify(
                `Книга «${book.title}» успешно удалена`,
                'success'
            );

            // При удалении последней книги на текущей странице,
            // делаем переход на предыдущую страницу.
            if (books.length === 1 && page > 1) {
                setPage((prev) => prev - 1);
            } else {
                setRefreshVersion((prev) => prev + 1);
            }
        } catch (err) {
            const message = getErrorMessage(
                err,
                'Не удалось удалить книгу'
            );

            notify(message, 'error');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="books-page">
            <div className="page-head">
                <h1>Каталог книг</h1>
                <Button variant="secondary" onClick={() => setTableView((prev) => !prev)}>
                    {tableView ? 'Карточки' : 'Таблица'}
                </Button>
            </div>

            <form className="filters card" onSubmit={handleFilterSubmit}>
                <input
                    className="filters__search"
                    name="search"
                    placeholder="Поиск по названию или описанию..."
                    value={filters.search}
                    onChange={handleFilterChange}
                />

                <input
                    name="title"
                    placeholder="Точное название"
                    value={filters.title}
                    onChange={handleFilterChange}
                />

                <select
                    name="author_id"
                    value={filters.author_id}
                    onChange={handleFilterChange}
                >
                    <option value="">Все авторы</option>
                    {authors.map((author) => (
                        <option key={author.id} value={author.id}>
                            {author.full_name}
                        </option>
                    ))}
                </select>

                <select
                    name="category_id"
                    value={filters.category_id}
                    onChange={handleFilterChange}
                >
                    <option value="">Все категории</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>

                <select
                    name="genre_id"
                    aria-label="Жанр"
                    aria-describedby={genres === null ? 'genre-error' : undefined}
                    disabled={genres === null}
                    value={filters.genre_id}
                    onChange={handleFilterChange}
                >
                    <option value="">Все жанры</option>
                    {genres?.map((genre) => (
                        <option key={genre.id} value={genre.id}>
                            {genre.name}
                        </option>
                    ))}
                </select>

                {genres === null && (
                    <span id="genre-error" role="alert">
                        Не удалось загрузить жанры.
                    </span>
                )}

                <input
                    type="number"
                    name="pub_year"
                    placeholder="Точный год"
                    aria-label="Точный год издания"
                    value={filters.pub_year}
                    onChange={handleFilterChange}
                />

                <input
                    type="number"
                    name="pub_year_from"
                    placeholder="Год от"
                    aria-label="Начальный год издания"
                    value={filters.pub_year_from}
                    onChange={handleFilterChange}
                />

                <input
                    type="number"
                    name="pub_year_to"
                    placeholder="Год до"
                    aria-label="Конечный год издания"
                    value={filters.pub_year_to}
                    onChange={handleFilterChange}
                />

                <select
                    name="sort_by"
                    aria-label="Поле сортировки"
                    value={filters.sort_by}
                    onChange={handleFilterChange}
                >
                    <option value="id">По ID</option>
                    <option value="title">По названию</option>
                    <option value="pub_year">По году издания</option>
                </select>

                <select
                    name="sort_order"
                    aria-label="Порядок сортировки"
                    value={filters.sort_order}
                    onChange={handleFilterChange}
                >
                    <option value="asc">По возрастанию</option>
                    <option value="desc">По убыванию</option>
                </select>

                <Button type="submit">Найти</Button>

                <Button variant="secondary" onClick={resetFilters}>Сбросить</Button>
            </form>

            <Message type="error">{error}</Message>

            {isAuthenticated && (
                <AddBookForm
                    authors={authors}
                    onCreated={() => setRefreshVersion((version) => version + 1)}
                />
            )}

            {!loading && !error && (
                <p>Найдено книг: {total}</p>
            )}

            {loading ? (
                <Loader />
            ) : books.length === 0 ? (
                <p className="empty">Книги не найдены.</p>
            ) : tableView ? (
                <Table<Book>
                    data={books}
                    rowKey={(book) => book.id}
                    sortBy={appliedFilters.sort_by}
                    sortOrder={appliedFilters.sort_order}
                    onSort={handleSort}
                    columns={[
                        {
                            key: 'id',
                            title: 'ID',
                            sortable: true,
                        },
                        {
                            key: 'title',
                            title: 'Название',
                            sortable: true,
                            render: (book) => (
                                <Link to={`/books/${book.id}`}>
                                    {book.title}
                                </Link>
                            ),
                        },
                        {
                            key: 'pub_year',
                            title: 'Год издания',
                            sortable: true,
                        },
                        {
                            key: 'author_id',
                            title: 'Автор',
                            render: (book) =>
                                authorsById[book.author_id] ||
                                `Автор #${book.author_id}`,
                        },
                    ]}
                    renderActions={
                        isAuthenticated
                            ? (book) => (
                                <>
                                    <Link
                                        to={`/books/${book.id}/edit`}
                                        className="btn btn--ghost"
                                    >
                                        Редактировать
                                    </Link>

                                    <Button
                                        variant="secondary"
                                        disabled={deletingId !== null}
                                        onClick={() => handleDelete(book)}
                                    >
                                        {deletingId === book.id
                                            ? 'Удаление...'
                                            : 'Удалить'}
                                    </Button>
                                </>
                            )
                            : undefined
                    }
                />
            ) : (
                <div className="grid">
                    {books.map((book) => (
                        <BookCard
                            key={book.id}
                            book={book}
                            authorName={authorsById[book.author_id]}
                        />
                    ))}
                </div>
            )}

            <div className="pagination">
                <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={page <= 1 || loading || deletingId !== null}
                    onClick={() => setPage((prev) => prev - 1)}
                >
                    ← Назад
                </button>

                <span>
                    Страница {page} из {Math.max(1, totalPages)}
                </span>

                <button
                    type="button"
                    className="btn btn--ghost"
                    disabled={
                        page >= totalPages ||
                        loading ||
                        deletingId !== null
                    }
                    onClick={() => setPage((prev) => prev + 1)}
                >
                    Вперёд →
                </button>
            </div>
        </div>
    );
}

function AddBookForm({ authors, onCreated }: AddBookFormProps) {
    const [open, setOpen] = useState(false);
    return (
        <div className="card add-book">
            <button type="button" className="add-book__toggle" onClick={() => setOpen((prev) => !prev)}>
                {open ? '− Скрыть форму' : '+ Добавить книгу'}
            </button>
            <div hidden={!open}>
                <BookForm authors={authors} onSaved={onCreated} />
            </div>
            {' '}<Link to="/books/new">Открыть отдельную форму</Link>
        </div>
    );
}

export default Books;
