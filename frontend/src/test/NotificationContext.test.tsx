import { act, render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import {
    NotificationProvider,
    useNotification,
} from '../context/NotificationContext';

function TestComponent() {
    const { notify } = useNotification();

    return (
        <>
            <button
                onClick={() => notify('Успешная операция', 'success')}
            >
                Успех
            </button>

            <button
                onClick={() => notify('Ошибка операции', 'error')}
            >
                Ошибка
            </button>
        </>
    );
}

function renderNotifications() {
    render(
        <NotificationProvider>
            <TestComponent />
        </NotificationProvider>
    );
}

afterEach(() => {
    vi.useRealTimers();
});

test('отображается уведомление об успехе', async () => {
    renderNotifications();

    await userEvent.click(
        screen.getByRole('button', { name: 'Успех' })
    );

    expect(
        screen.getByText('Успешная операция')
    ).toBeInTheDocument();
});

test('отображается уведомление об ошибке', async () => {
    renderNotifications();

    await userEvent.click(
        screen.getByRole('button', { name: 'Ошибка' })
    );

    expect(
        screen.getByRole('alert')
    ).toHaveTextContent('Ошибка операции');
});

test('уведомление можно закрыть вручную', async () => {
    renderNotifications();

    await userEvent.click(
        screen.getByRole('button', { name: 'Успех' })
    );

    await userEvent.click(
        screen.getByRole('button', {
            name: 'Закрыть уведомление',
        })
    );

    expect(
        screen.queryByText('Успешная операция')
    ).not.toBeInTheDocument();
});

test('уведомление исчезает через 4 секунды', () => {
    vi.useFakeTimers();

    renderNotifications();

    // fireEvent работает синхронно и не конфликтует с фейковыми таймерами
    fireEvent.click(screen.getByRole('button', { name: 'Успех' }));

    expect(screen.getByText('Успешная операция')).toBeInTheDocument();

    act(() => {
        vi.advanceTimersByTime(4000);
    });

    expect(screen.queryByText('Успешная операция')).not.toBeInTheDocument();

    vi.useRealTimers(); // Не забывайте сбрасывать таймеры в конце
});
