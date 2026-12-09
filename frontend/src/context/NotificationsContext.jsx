/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { apiGet, apiPatch } from '../utils/api';

const NotificationsContext = createContext(null);

// Notifications for the signed-in user. The unread count powers the bell dot.
export function NotificationsProvider({ children }) {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchNotifications = useCallback(async () => {
        const res = await apiGet('/notifications');
        return {
            items: res.data || [],
            unreadCount: res.unreadCount ?? 0,
        };
    }, []);

    useEffect(() => {
        let active = true;

        fetchNotifications()
            .then((data) => {
                if (!active) return;
                setNotifications(data.items);
                setUnreadCount(data.unreadCount);
                setError('');
            })
            .catch((err) => {
                if (active) setError(err.message || 'Unable to load notifications.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [fetchNotifications]);

    const refresh = useCallback(async () => {
        setError('');
        try {
            const data = await fetchNotifications();
            setNotifications(data.items);
            setUnreadCount(data.unreadCount);
            return data;
        } catch (err) {
            setError(err.message || 'Unable to load notifications.');
            throw err;
        } finally {
            setLoading(false);
        }
    }, [fetchNotifications]);

    const markRead = useCallback(async (id) => {
        const res = await apiPatch(`/notifications/${id}/read`, {});
        setNotifications((prev) =>
            prev.map((item) => (item._id === id ? res.data : item))
        );
        setUnreadCount((prev) => (typeof res.unreadCount === 'number' ? res.unreadCount : prev));
        return res.data;
    }, []);

    const markAllRead = useCallback(async () => {
        await apiPatch('/notifications/read-all', {});
        setNotifications((prev) =>
            prev.map((item) => (item.read ? item : { ...item, read: true, readAt: new Date().toISOString() }))
        );
        setUnreadCount(0);
    }, []);

    const value = useMemo(
        () => ({ notifications, unreadCount, loading, error, refresh, markRead, markAllRead }),
        [notifications, unreadCount, loading, error, refresh, markRead, markAllRead]
    );

    return (
        <NotificationsContext.Provider value={value}>
            {children}
        </NotificationsContext.Provider>
    );
}

export function useNotifications() {
    const ctx = useContext(NotificationsContext);
    if (!ctx) throw new Error('useNotifications must be used within a NotificationsProvider');
    return ctx;
}
