import { Link } from 'react-router-dom';
import type { Book } from '../types.js';

interface BookCardProps {
  book: Book;
  authorName?: string;
}

export default function BookCard({ book, authorName }: BookCardProps) {
  return (
    <div className="book-card">
      <Link to={`/books/${book.id}`}>
        <h3>{book.title}</h3>
      </Link>
      <p>{book.pub_year}</p>
      <p>{authorName || `Автор #${book.author_id}`}</p>
    </div>
  );
}