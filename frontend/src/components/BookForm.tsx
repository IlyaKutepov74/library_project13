import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import type { Author, Book, BookCreate } from '../types';
import { createBook, updateBook } from '../services/books';
import { getErrorMessage } from '../utils/error';
import { useNotification } from '../context/NotificationContext';
import Message from './Message';
import Button from './ui/Button';
import Input from './ui/Input';

interface BookFormProps {
    authors: Author[];
    book?: Book;
    onSaved: () => void;
}

export default function BookForm({ authors, book, onSaved }: BookFormProps) {
    const { notify } = useNotification();
    const [form, setForm] = useState({
        title: book?.title ?? '',
        pub_year: book ? String(book.pub_year) : '',
        author_id: book ? String(book.author_id) : '',
        description: book?.description ?? '',
    });
    const [error, setError] = useState('');
    const [titleError, setTitleError] = useState('');
    const [saving, setSaving] = useState(false);

    const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        if (name === 'title') setTitleError('');
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError('');
        if (!form.title.trim()) { setTitleError('Введите название книги'); return; }
        const payload: BookCreate = {
            title: form.title.trim(), pub_year: Number(form.pub_year),
            author_id: Number(form.author_id), description: form.description || null,
        };
        setSaving(true);
        try {
            if (book) await updateBook(book.id, payload);
            else await createBook(payload);
            notify(
                book
                    ? 'Книга успешно обновлена'
                    : 'Книга успешно добавлена',
                'success'
            );
            if (!book) setForm({ title: '', pub_year: '', author_id: '', description: '' });
            onSaved();
        } catch (err) {
            const message = getErrorMessage(
                err,
                'Не удалось сохранить книгу'
            );

            setError(message);
            notify(message, 'error');
        } finally {
            setSaving(false);
        }
    };

    return (
        <form className="form" onSubmit={handleSubmit}>
            <Message type="error">{error}</Message>
            <div className="form__row">
                <Input label="Название" name="title" value={form.title} onChange={handleChange} error={titleError} required />
                <Input label="Год издания" name="pub_year" type="number" value={form.pub_year} onChange={handleChange} required />
            </div>
            <label className="form__field">
                <span>Автор</span>
                <select name="author_id" value={form.author_id} onChange={handleChange} required>
                    <option value="">Выберите автора</option>
                    {authors.map((author) => <option key={author.id} value={author.id}>{author.full_name}</option>)}
                </select>
            </label>
            <label className="form__field">
                <span>Описание</span>
                <textarea name="description" rows={3} value={form.description} onChange={handleChange} />
            </label>
            <Button type="submit" disabled={saving}>{saving ? 'Сохранение...' : 'Сохранить'}</Button>
        </form>
    );
}
