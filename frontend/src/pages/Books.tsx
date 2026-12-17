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
import { getAuthors, getCategories, getGenres } from '../services/catalog';
import { getBooks } from '../services/books';
import { getErrorMessage } from '../utils/error';
import type { Author, Book, Category, Genre } from '../types';

interface Filters {
  search: string;
  title: string;
  author_id: string;
  category_id: string;
  genre_id: string;
  pub_year: string;
  pub_year_from: string;
  pub_year_to: string;
  sort_by: string;
  sort_order: string;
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

  const [tableView, setTableView] = useState(false);
  const [books, setBooks] = useState<Book[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [genres, setGenres] = useState<Genre[] | null>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
  const [appliedFilters, setAppliedFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
  const [page, setPage] = useState(0);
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

    const params: Record<string, string | number> = {
      limit: PAGE_SIZE,
      offset: page * PAGE_SIZE,
    };
    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (value !== '') params[key] = value;
    });

    getBooks(params)
      .then((data) => {
        if (active) setBooks(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err, 'Не удалось загрузить книги'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [appliedFilters, page, refreshVersion]);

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

    setPage(0);
    setAppliedFilters({ ...filters });
  };

  const resetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS });
    setAppliedFilters({ ...DEFAULT_FILTERS });
    setPage(0);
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

      {loading ? (
        <Loader />
      ) : books.length === 0 ? (
        <p className="empty">Книги не найдены.</p>
      ) : tableView ? (
        <Table<Book> data={books} rowKey={(book) => book.id} columns={[
          { key: 'title', title: 'Название', render: (book) => <Link to={`/books/${book.id}`}>{book.title}</Link> },
          { key: 'pub_year', title: 'Год издания' },
          { key: 'author_id', title: 'Автор', render: (book) => authorsById[book.author_id] || `Автор #${book.author_id}` },
        ]} />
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
          disabled={page === 0 || loading}
          onClick={() => setPage((prev) => Math.max(0, prev - 1))}
        >
          ← Назад
        </button>
        <span>Страница {page + 1}</span>
        <button
          type="button"
          className="btn btn--ghost"
          disabled={books.length < PAGE_SIZE || loading}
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
