import { useState } from 'react';
import Badge, { priorityVariant } from '../../components/Badge';
import ViewSwitcher from '../../components/ViewSwitcher';
import { tasks as seed } from '../../data/mockData';
import { formatDate, toISO, TODAY } from '../../utils/calender';
import styles from './MyTasksBoard.module.css';

const columns = [
    { status: 'To Do', tone: 'neutral' },
    { status: 'In Progress', tone: 'info' },
    { status: 'Completed', tone: 'success' },
];

const todayISO = toISO(TODAY);

export default function MyTasksBoard() {
    const [tasks, setTasks] = useState(seed);
    const [dragId, setDragId] = useState(null);
    const [overCol, setOverCol] = useState(null);

    const moveTask = (status) => {
        if (dragId === null) return;
        setTasks((prev) => prev.map((t) => (t.id === dragId ? { ...t, status } : t)));
        setDragId(null);
        setOverCol(null);
    };

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>My Tasks</h1>
                    <p>Drag tasks across columns to update their status.</p>
                </div>
                <ViewSwitcher active="board" />
            </header>

            <div className={styles.board}>
                {columns.map((col) => {
                    const items = tasks.filter((t) => t.status === col.status);
                    return (
                        <section
                            key={col.status}
                            className={`${styles.column} ${overCol === col.status ? styles.dropActive : ''}`}
                            onDragOver={(e) => { e.preventDefault(); setOverCol(col.status); }}
                            onDragLeave={() => setOverCol(null)}
                            onDrop={(e) => { e.preventDefault(); moveTask(col.status); }}
                        >
                            <div className={styles.colHead}>
                                <div className={styles.colTitle}>
                                    <span className={`${styles.dot} ${styles[col.tone]}`} />
                                    {col.status.toUpperCase()}
                                    <span className={styles.count}>{items.length}</span>
                                </div>
                                <button type="button" className={styles.addBtn} aria-label={`Add task to ${col.status}`}>+</button>
                            </div>

                            <div className={styles.cards}>
                                {items.map((t) => {
                                    const overdue = t.due < todayISO && t.status !== 'Completed';
                                    return (
                                        <article
                                            key={t.id}
                                            draggable
                                            onDragStart={() => setDragId(t.id)}
                                            onDragEnd={() => setDragId(null)}
                                            className={`${styles.card} ${dragId === t.id ? styles.dragging : ''}`}
                                        >
                                            <div className={styles.cardTop}>
                                                <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                                                <span className={overdue ? styles.overdue : styles.date}>{formatDate(t.due)}</span>
                                            </div>
                                            <h3>{t.title}</h3>
                                            <p>{t.description}</p>
                                            <small>{t.project}</small>
                                        </article>
                                    );
                                })}
                            </div>
                        </section>
                    );
                })}
            </div>
        </>
    );
}