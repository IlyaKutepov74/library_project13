import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import Button from './ui/Button';
import Input from './ui/Input';
import Message from './Message';

import {
    createAuthor,
    updateAuthor,
} from '../services/catalog';

import { getErrorMessage } from '../utils/error';
import { useNotification } from '../context/NotificationContext';

import type { Author, AuthorCreate } from '../types';

// Если автор передан в компонент, форма заполняется его данными.
// Если нет - отображаются пустые поля.
interface AuthorFormProps {
    author?: Author;
    onSaved: () => void;
}

{/*
Форма поддерживает:
- режим создания (Create)
- режим редактирования (Update)
- определение режима по параметру URL
- валидацию полей
- обработку ошибок API
*/}
export default function AuthorForm({
    author,
    onSaved,
}: AuthorFormProps) {
    const { notify } = useNotification();

    const [form, setForm] = useState({
        full_name: author?.full_name ?? '',
        birth_year: author?.birth_year?.toString() ?? '',
        bio: author?.bio ?? '',
    });

    const [error, setError] = useState('');
    const [nameError, setNameError] = useState('');
    const [yearError, setYearError] = useState('');
    const [saving, setSaving] = useState(false);

    const handleChange = (
        event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = event.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        if (name === 'full_name') setNameError('');
        if (name === 'birth_year') setYearError('');

        setError('');
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        setError('');
        setNameError('');
        setYearError('');

        const fullName = form.full_name.trim();

        if (fullName.length < 2) {
            setNameError(
                'ФИО должно содержать минимум 2 символа'
            );
            return;
        }

        const birthYear = form.birth_year !== ''
            ? Number(form.birth_year)
            : null;

        if (
            birthYear !== null &&
            (
                !Number.isInteger(birthYear) ||
                birthYear < 0 ||
                birthYear > new Date().getFullYear()
            )
        ) {
            setYearError('Введите корректный год рождения');
            return;
        }

        const payload: AuthorCreate = {
            full_name: fullName,
            birth_year: birthYear,
            bio: form.bio.trim() || null,
        };

        setSaving(true);

        try {
            if (author) {
                await updateAuthor(author.id, payload);

                notify(
                    'Автор успешно обновлён',
                    'success'
                );
            } else {
                await createAuthor(payload);

                notify(
                    'Автор успешно добавлен',
                    'success'
                );
            }

            onSaved();
        } catch (err) {
            const message = getErrorMessage(
                err,
                'Не удалось сохранить автора'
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

            <Input
                label="ФИО автора"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                error={nameError}
                placeholder="Лев Николаевич Толстой"
                maxLength={255}
                required
            />

            <Input
                label="Год рождения"
                name="birth_year"
                type="number"
                value={form.birth_year}
                onChange={handleChange}
                error={yearError}
                placeholder="1828"
                min={0}
                max={new Date().getFullYear()}
            />

            <label className="form__field">
                <span>Биография</span>

                <textarea
                    name="bio"
                    rows={6}
                    value={form.bio}
                    onChange={handleChange}
                    placeholder="Введите биографию автора..."
                    maxLength={5000}
                />

                <small>{form.bio.length} / 5000</small>
            </label>

            <Button type="submit" disabled={saving}>
                {saving
                    ? 'Сохранение...'
                    : author
                        ? 'Сохранить изменения'
                        : 'Добавить автора'}
            </Button>
        </form>
    );
}
