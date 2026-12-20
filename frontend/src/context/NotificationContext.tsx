import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useRef,
    useState,
} from 'react';

import type { ReactNode } from 'react';

import Message from '../components/Message';

type NotificationType = 'success' | 'error' | 'info';

interface Notification {
    id: number;
    message: string;
    type: NotificationType;
}

interface NotificationContextType {
    notify: (
        message: string,
        type?: NotificationType
    ) => void;
}

const NotificationContext =
    createContext<NotificationContextType | null>(null);

interface NotificationProviderProps {
    children: ReactNode;
}

export function NotificationProvider({
    children,
}: NotificationProviderProps) {
    const [notifications, setNotifications] =
        useState<Notification[]>([]);

    const nextId = useRef(0);

    const notify = useCallback(
        (message: string, type: NotificationType = 'info') => {
            const notification: Notification = {
                id: ++nextId.current,
                message,
                type,
            };

            setNotifications((prev) => [
                ...prev,
                notification,
            ]);
        },
        []
    );

    const removeNotification = useCallback((id: number) => {
        setNotifications((prev) =>
            prev.filter((item) => item.id !== id)
        );
    }, []);

    return (
        <NotificationContext.Provider value={{ notify }}>
            {children}

            <div className="notifications">
                {notifications.map((item) => (
                    <NotificationItem
                        key={item.id}
                        notification={item}
                        onClose={removeNotification}
                    />
                ))}
            </div>
        </NotificationContext.Provider>
    );
}

interface NotificationItemProps {
    notification: Notification;
    onClose: (id: number) => void;
}

{/*
Каждое уведомление:
- отображается в течение четырёх секунд
- может быть закрыто вручную
- имеет собственный идентификатор
- сохраняется при переходе между страницами
- не вытесняет предыдущие уведомления
*/}
function NotificationItem({
    notification,
    onClose,
}: NotificationItemProps) {
    useEffect(() => {
        const timer = window.setTimeout(() => {
            onClose(notification.id);
        }, 4000);

        return () => window.clearTimeout(timer);
    }, [notification.id, onClose]);

    return (
        <div
            role={notification.type === 'error' ? 'alert' : 'status'}
        >
            <Message type={notification.type}>
                <div className="notification-content">
                    <span>{notification.message}</span>

                    <button
                        type="button"
                        className="notification-close"
                        aria-label="Закрыть уведомление"
                        onClick={() => onClose(notification.id)}
                    >
                        ×
                    </button>
                </div>
            </Message>
        </div>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useNotification() {
    const context = useContext(NotificationContext);

    if (!context) {
        throw new Error(
            'useNotification должен использоваться внутри NotificationProvider'
        );
    }

    return context;
}
