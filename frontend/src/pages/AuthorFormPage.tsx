import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

import AuthorForm from '../components/AuthorForm';
import Loader from '../components/Loader';
import Message from '../components/Message';

import { getAuthor } from '../services/catalog';
import { getErrorMessage } from '../utils/error';

import type { Author } from '../types';

export default function AuthorFormPage() {
    const { id } = useParams();

    return (
        <AuthorFormContent
            key={id ?? 'new'}
            id={id}
        />
    );
}

function AuthorFormContent({ id }: { id?: string }) {
    const navigate = useNavigate();

    const [author, setAuthor] = useState<Author>();
    const [loading, setLoading] = useState(id !== undefined);
    const [error, setError] = useState('');

    useEffect(() => {
        if (id === undefined) return;

        const authorId = Number(id);

        if (!Number.isSafeInteger(authorId) || authorId <= 0) {
            setError('Некорректный ID автора');
            setLoading(false);
            return;
        }

        let active = true;

        getAuthor(authorId)
            .then((data) => {
                if (active) setAuthor(data);
            })
            .catch((err) => {
                if (active) {
                    setError(
                        getErrorMessage(
                            err,
                            'Не удалось загрузить автора'
                        )
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    return (
        <div>
            <Link to="/authors" className="back-link">
                ← К списку авторов
            </Link>

            <h1>
                {id === undefined
                    ? 'Добавить автора'
                    : 'Редактировать автора'}
            </h1>

            {loading ? (
                <Loader />
            ) : error ? (
                <Message type="error">
                    {error}
                </Message>
            ) : (
                <div className="card">
                    <AuthorForm
                        author={author}
                        onSaved={() => navigate('/authors')}
                    />
                </div>
            )}
        </div>
    );
}
