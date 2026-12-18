import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BookForm from '../components/BookForm';
import Loader from '../components/Loader';
import Message from '../components/Message';
import { getBook } from '../services/books';
import { getAuthor, getAuthors } from '../services/catalog';
import { getErrorMessage } from '../utils/error';
import type { Author, Book } from '../types';

export default function BookFormPage() {
  const { id } = useParams();
  // При смене маршрута форма и её состояние создаются заново.
  return <BookFormContent key={id ?? 'new'} id={id} />;
}

function BookFormContent({ id }: { id?: string }) {
  const navigate = useNavigate();
  const [authors, setAuthors] = useState<Author[]>([]);
  const [book, setBook] = useState<Book>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const bookId = Number(id);
        if (id !== undefined && (!Number.isSafeInteger(bookId) || bookId <= 0)) {
          throw new Error('Некорректный ID книги');
        }
        const [list, current] = await Promise.all([
          getAuthors({ limit: 100 }), id === undefined ? Promise.resolve(undefined) : getBook(bookId),
        ]);
        if (current && !list.some((author) => author.id === current.author_id)) {
          list.push(await getAuthor(current.author_id));
        }
        if (active) { setAuthors(list); setBook(current); }
      } catch (err) {
        if (active) setError(getErrorMessage(err, 'Не удалось загрузить форму'));
      } finally { if (active) setLoading(false); }
    }
    void load();
    return () => { active = false; };
  }, [id]);

  return (
    <div>
      <Link to="/books" className="back-link">← К каталогу</Link>
      <h1>{id === undefined ? 'Добавить книгу' : 'Редактировать книгу'}</h1>
      {loading ? <Loader /> : error ? <Message type="error">{error}</Message> : (
        <div className="card">
          <BookForm authors={authors} book={book} onSaved={() => navigate(book ? `/books/${book.id}` : '/books')} />
        </div>
      )}
    </div>
  );
}
