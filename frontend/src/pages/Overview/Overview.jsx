import AppLayout from '../../layouts/AppLayout';
import Badge, { priorityVariant, statusVariant, statusIcon } from '../../components/Badge';
import { tasks } from '../../data/mockData';
import { formatDate, toISO } from '../../utils/calender';
import { useAuth } from '../../context/AuthContext';
import styles from './Overview.module.css';

const stats = [
    { label: 'Total Tasks', value: 42, note: 'Across 5 active projects', icon: '▤', tone: 'primary' },
    { label: 'In Progress', value: 14, note: '4 scheduled for today', icon: '◷', tone: 'info' },
    { label: 'Completed', value: 25, note: '60% completion rate', icon: '✓', tone: 'success' },
    { label: 'Overdue', value: 3, note: 'Needs immediate review', icon: '!', tone: 'danger', alert: true },
];

const donut = [
    { label: 'Completed', pct: 60, count: 25, color: 'var(--color-success)' },
    { label: 'In Progress', pct: 33, count: 14, color: 'var(--color-info)' },
    { label: 'Pending', pct: 7, count: 3, color: 'var(--color-neutral)' },
];

const deadlines = [
    { id: 1, title: 'Submit app store screenshots', project: 'Mobile App Development', priority: 'High', dueLabel: 'Due Tomorrow', urgent: true },
    { id: 2, title: 'Audit hero typography & responsive grid', project: 'Website Redesign', priority: 'High', dueLabel: 'Dec 8, 2026' },
    { id: 3, title: 'Schedule newsletter blast for Q4', project: 'Marketing Campaign', priority: 'Medium', dueLabel: 'Dec 10, 2026' },
];

const C = 2 * Math.PI * 50; // donut circumference (r = 50)

export default function Overview() {
    const { user } = useAuth();
    const firstName = user?.name?.split(' ')[0] || 'there';

    const now = new Date();
    const hour = now.getHours();
    const greeting =
        hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 21 ? 'Good evening' : 'Good night';
    const todayLabel = formatDate(toISO(now));

    return (
        <AppLayout active="overview" title="Overview" showNotificationDot>
            <section className={styles.header}>
                <div>
                    <h1>{greeting}, {firstName}!</h1>
                    <p>Here's what's happening with your work today.</p>
                </div>
                <span className={styles.dateChip}>{todayLabel}</span>
            </section>

            <section className={styles.stats}>
                {stats.map((s) => (
                    <article key={s.label} className={styles.statCard}>
                        <div className={styles.statTop}>
                            <span>{s.label}</span>
                            <span className={`${styles.statIcon} ${styles[s.tone]}`}>{s.icon}</span>
                        </div>
                        <strong className={styles.statValue}>{s.value}</strong>
                        <small className={s.alert ? styles.alertText : styles.muted}>{s.note}</small>
                    </article>
                ))}
            </section>

            <section className={styles.mainGrid}>
                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <h2>My Tasks</h2>
                            <p>Recent tasks across your active projects</p>
                        </div>
                        <a href="/my-tasks" className={styles.link}>Open My Tasks</a>
                    </div>
                    <ul className={styles.taskList}>
                        {tasks.slice(0, 5).map((t) => (
                            <li key={t.id} className={styles.taskRow}>
                                <div className={styles.taskMain}>
                                    <span className={`${styles.taskIcon} ${styles[statusVariant[t.status]]}`}>{statusIcon[t.status]}</span>
                                    <div className={styles.taskText}>
                                        <strong>{t.title}</strong>
                                        <small>{t.project}</small>
                                    </div>
                                </div>
                                <div className={styles.taskMeta}>
                                    <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                                    <Badge variant={statusVariant[t.status]}>{t.status}</Badge>
                                    <span className={styles.date}>{formatDate(t.due)}</span>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <h2>Task Progress</h2>
                            <p>Completion breakdown across 42 tasks</p>
                        </div>
                    </div>
                    <div className={styles.donutWrap}>
                        <svg viewBox="0 0 120 120" className={styles.donut} role="img" aria-label="60% completed">
                            <circle cx="60" cy="60" r="50" fill="none" stroke="var(--color-neutral-soft)" strokeWidth="14" />
                            {donut.map((seg, index) => {
                                const len = (C * seg.pct) / 100;
                                const offset = donut
                                    .slice(0, index)
                                    .reduce((sum, item) => sum + (C * item.pct) / 100, 0);
                                return (
                                    <circle key={seg.label} cx="60" cy="60" r="50" fill="none" stroke={seg.color} strokeWidth="14"
                                        strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset} transform="rotate(-90 60 60)" />
                                );
                            })}
                        </svg>
                        <div className={styles.donutCenter}>
                            <strong>60%</strong>
                            <span>Completed</span>
                        </div>
                    </div>
                    <ul className={styles.legend}>
                        {donut.map((seg) => (
                            <li key={seg.label}>
                                <span className={styles.dot} style={{ background: seg.color }} />
                                {seg.label}
                                <span>{seg.count} tasks ({seg.pct}%)</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className={styles.card}>
                <div className={styles.cardHead}>
                    <div>
                        <h2>Upcoming Deadlines</h2>
                        <p>Tasks due within the next 7 days</p>
                    </div>
                    <a href="/my-tasks" className={styles.link}>View All Tasks</a>
                </div>
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Project</th>
                                <th>Priority</th>
                                <th>Due Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {deadlines.map((d) => (
                                <tr key={d.id}>
                                    <td className={styles.taskTitle}>{d.title}</td>
                                    <td className={styles.projectName}>{d.project}</td>
                                    <td>
                                        <Badge variant={priorityVariant[d.priority]}>{d.priority}</Badge>
                                    </td>
                                    <td>
                                        <span className={d.urgent ? styles.urgent : styles.muted}>
                                            {d.dueLabel}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </AppLayout>
    );
}