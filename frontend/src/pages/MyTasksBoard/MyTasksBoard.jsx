import { useState } from 'react';
import Badge, { priorityVariant } from '../../components/Badge';
import { formatApiDate, toISO } from '../../utils/calender';
import styles from './MyTasksBoard.module.css';

const columns = [
    { status: 'To Do', tone: 'neutral' },
    { status: 'In Progress', tone: 'info' },
    { status: 'Completed', tone: 'success' },
];

export default function TaskBoardView({ tasks, onStatusChange, onView }) {
    const [dragId, setDragId] = useState(null);
    const [overCol, setOverCol] = useState(null);
    const todayISO = toISO(new Date());

    const moveTask = (status) => {
        if (!dragId) return;
        const task = tasks.find((item) => item._id === dragId);
        setDragId(null);
        setOverCol(null);
        if (task && task.status !== status) onStatusChange?.(task, status);
    };

    return (
        <div className={styles.board}>
            {columns.map((col) => {
                const items = tasks.filter((task) => task.status === col.status);
                return (
                    <section
                        key={col.status}
                        className={`${styles.column} ${overCol === col.status ? styles.dropActive : ''}`}
                        onDragOver={(event) => { event.preventDefault(); setOverCol(col.status); }}
                        onDragLeave={() => setOverCol(null)}
                        onDrop={(event) => { event.preventDefault(); moveTask(col.status); }}
                    >
                        <div className={styles.colHead}>
                            <div className={styles.colTitle}>
                                <span className={`${styles.dot} ${styles[col.tone]}`} />
                                {col.status.toUpperCase()}
                                <span className={styles.count}>{items.length}</span>
                            </div>
                        </div>

                        <div className={styles.cards}>
                            {items.map((task) => {
                                const dueISO = task.dueDate ? String(task.dueDate).slice(0, 10) : '';
                                const overdue = dueISO && dueISO < todayISO && task.status !== 'Completed';
                                return (
                                    <article
                                        key={task._id}
                                        draggable
                                        onDragStart={() => setDragId(task._id)}
                                        onDragEnd={() => setDragId(null)}
                                        onClick={() => onView?.(task)}
                                        className={`${styles.card} ${dragId === task._id ? styles.dragging : ''}`}
                                    >
                                        <div className={styles.cardTop}>
                                            <Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge>
                                            <span className={overdue ? styles.overdue : styles.date}>
                                                {formatApiDate(task.dueDate) || 'No due date'}
                                            </span>
                                        </div>
                                        <h3>{task.title}</h3>
                                        {task.description && <p>{task.description}</p>}
                                        <small>
                                            {task.project?.name || '—'}
                                            {task.assignee?.name ? ` · ${task.assignee.name}` : ''}
                                        </small>
                                    </article>
                                );
                            })}
                            {items.length === 0 && <p className={styles.emptyCol}>No tasks</p>}
                        </div>
                    </section>
                );
            })}
        </div>
    );
}
