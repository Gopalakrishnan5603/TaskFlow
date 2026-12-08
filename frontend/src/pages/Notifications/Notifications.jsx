import { useState } from 'react';
import { notifications as seed } from '../../data/mockData';
import styles from './Notifications.module.css';

const iconMap = {
    deadline: { icon: '◷', tone: 'warning' },
    overdue: { icon: '⚠', tone: 'danger' },
    completed: { icon: '✓', tone: 'success' },
    project: { icon: '▭', tone: 'primary' },
};

export default function Notifications() {
    const [items, setItems] = useState(seed);

    const markAll = () => setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    const markOne = (id) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>Notifications</h1>
                    <p>Stay updated on upcoming deadlines, completed tasks, and project activity.</p>
                </div>
                <button type="button" className={styles.markBtn} onClick={markAll}>✓✓ Mark all as read</button>
            </header>

            <section className={styles.card}>
                {items.map((n) => {
                    const meta = iconMap[n.type];
                    return (
                        <button
                            key={n.id}
                            type="button"
                            onClick={() => markOne(n.id)}
                            className={`${styles.item} ${n.unread ? styles.unread : ''}`}
                        >
                            <span className={`${styles.iconWrap} ${styles[meta.tone]}`}>{meta.icon}</span>
                            <span className={styles.text}>
                                <strong>{n.title}</strong> {n.message}
                                <small>{n.meta}</small>
                            </span>
                            {n.unread && <span className={styles.dot} />}
                        </button>
                    );
                })}
            </section>
        </>
    );
}