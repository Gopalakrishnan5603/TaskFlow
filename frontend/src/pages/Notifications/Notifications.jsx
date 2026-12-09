import { useEffect, useState } from 'react';
import {
    FiAlertTriangle,
    FiCheck,
    FiCheckCircle,
    FiClipboard,
    FiClock,
    FiRefreshCw,
    FiUsers,
} from 'react-icons/fi';
import { useNotifications } from '../../context/NotificationsContext';
import styles from './Notifications.module.css';

const iconMap = {
    task_assigned: { icon: FiClipboard, tone: 'primary' },
    task_status_changed: { icon: FiRefreshCw, tone: 'warning' },
    project_member_added: { icon: FiUsers, tone: 'success' },
    // Legacy types kept so older records still render.
    deadline: { icon: FiClock, tone: 'warning' },
    overdue: { icon: FiAlertTriangle, tone: 'danger' },
    completed: { icon: FiCheckCircle, tone: 'success' },
    project: { icon: FiClipboard, tone: 'primary' },
};

const whenLabel = (value) => {
    if (!value) return '';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    });
};

export default function Notifications() {
    const { notifications, unreadCount, loading, error, refresh, markRead, markAllRead } = useNotifications();
    const [markingAll, setMarkingAll] = useState(false);

    // Pull fresh notifications whenever the page is opened.
    useEffect(() => {
        refresh().catch(() => {});
    }, [refresh]);

    const handleMarkAll = async () => {
        if (!unreadCount || markingAll) return;
        setMarkingAll(true);
        try {
            await markAllRead();
        } catch {
            // The context keeps the previous state when the request fails.
        } finally {
            setMarkingAll(false);
        }
    };

    const handleMarkOne = (notification) => {
        if (notification.read) return;
        markRead(notification._id).catch(() => {});
    };

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>Notifications</h1>
                    <p>Task assignments, status changes, and project invites.</p>
                </div>
                <button
                    type="button"
                    className={styles.markBtn}
                    onClick={handleMarkAll}
                    disabled={!unreadCount || markingAll}
                >
                    <FiCheck aria-hidden="true" /> {markingAll ? 'Marking…' : 'Mark all as read'}
                </button>
            </header>

            {unreadCount > 0 && (
                <p className={styles.countPill}>{unreadCount} unread</p>
            )}

            {error && <p className={styles.error}>{error}</p>}

            <section className={styles.card}>
                {loading && !notifications.length && (
                    <p className={styles.empty}>Loading notifications…</p>
                )}

                {!loading && !notifications.length && (
                    <p className={styles.empty}>You&apos;re all caught up — no notifications yet.</p>
                )}

                {notifications.map((notification) => {
                    const meta = iconMap[notification.type] || iconMap.project;
                    const Icon = meta.icon;
                    const time = whenLabel(notification.createdAt);
                    const metaText = [notification.project?.name, time].filter(Boolean).join(' · ');

                    return (
                        <button
                            key={notification._id}
                            type="button"
                            onClick={() => handleMarkOne(notification)}
                            className={`${styles.item} ${notification.read ? '' : styles.unread}`}
                        >
                            <span className={`${styles.iconWrap} ${styles[meta.tone]}`}>
                                <Icon aria-hidden="true" />
                            </span>
                            <span className={styles.text}>
                                <strong>{notification.title}</strong> {notification.message}
                                {metaText && <small>{metaText}</small>}
                            </span>
                            {!notification.read && <span className={styles.dot} />}
                        </button>
                    );
                })}
            </section>
        </>
    );
}
