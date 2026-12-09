import { Link } from 'react-router-dom';
import AppLayout from '../../layouts/AppLayout';
import Badge, { priorityVariant, statusVariant, statusIcon } from '../../components/Badge';
import { FiAlertTriangle, FiCheckCircle, FiClock, FiList } from 'react-icons/fi';
import Pagination from '../../components/Pagination';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectsContext';
import { useTasks } from '../../context/TasksContext';
import { usePagination } from '../../hooks/usePagination';
import { formatApiDate, formatDate, toISO } from '../../utils/calender';
import styles from './Overview.module.css';

const C = 2 * Math.PI * 50; // donut circumference (r = 50)

const dueISOOf = (task) => (task.dueDate ? String(task.dueDate).slice(0, 10) : '');

const dueLabelOf = (iso, todayISO, tomorrowISO) => {
    if (!iso) return 'No due date';
    if (iso === todayISO) return 'Due Today';
    if (iso === tomorrowISO) return 'Due Tomorrow';
    return formatApiDate(iso);
};

export default function Overview() {
    const { user } = useAuth();
    const { projects } = useProjects();
    const { tasks } = useTasks();
    const firstName = user?.name?.split(' ')[0] || 'there';

    const now = new Date();
    const hour = now.getHours();
    const greeting =
        hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : hour < 21 ? 'Good evening' : 'Good night';
    const todayLabel = formatDate(toISO(now));

    const todayISO = toISO(now);
    const tomorrowISO = toISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
    const weekISO = toISO(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7));

    const total = tasks.length;
    const completed = tasks.filter((task) => task.status === 'Completed').length;
    const inProgress = tasks.filter((task) => task.status === 'In Progress').length;
    const todo = tasks.filter((task) => task.status === 'To Do').length;
    const overdue = tasks.filter(
        (task) => task.status !== 'Completed' && dueISOOf(task) && dueISOOf(task) < todayISO
    ).length;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;
    const activeProjects = projects.filter((project) => project.status !== 'Completed').length;

    const stats = [
        { label: 'Total Tasks', value: total, note: `Across ${activeProjects} active project${activeProjects === 1 ? '' : 's'}`, icon: FiList, tone: 'primary' },
        { label: 'In Progress', value: inProgress, note: `${todo} still to do`, icon: FiClock, tone: 'info' },
        { label: 'Completed', value: completed, note: `${completionRate}% completion rate`, icon: FiCheckCircle, tone: 'success' },
        { label: 'Overdue', value: overdue, note: overdue ? 'Needs immediate review' : 'Nothing overdue', icon: FiAlertTriangle, tone: 'danger', alert: overdue > 0 },
    ];

    const donut = [
        { label: 'Completed', pct: total ? Math.round((completed / total) * 100) : 0, count: completed, color: 'var(--color-success)' },
        { label: 'In Progress', pct: total ? Math.round((inProgress / total) * 100) : 0, count: inProgress, color: 'var(--color-info)' },
        { label: 'Pending', pct: total ? Math.round((todo / total) * 100) : 0, count: todo, color: 'var(--color-neutral)' },
    ];

    const recentTasks = tasks.slice(0, 5);
    const deadlines = tasks.filter((task) => {
        const iso = dueISOOf(task);
        return task.status !== 'Completed' && iso && iso >= todayISO && iso <= weekISO;
    });

    const {
        pageItems: deadlinePageItems,
        page: deadlinePage,
        pageCount: deadlinePageCount,
        total: deadlineTotal,
        pageSize: deadlinePageSize,
        setPage: setDeadlinePage,
    } = usePagination(deadlines);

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
                {stats.map((s) => {
                    const Icon = s.icon;
                    return (
                        <article key={s.label} className={styles.statCard}>
                            <div className={styles.statTop}>
                                <span>{s.label}</span>
                                <span className={`${styles.statIcon} ${styles[s.tone]}`}><Icon aria-hidden="true" /></span>
                            </div>
                            <strong className={styles.statValue}>{s.value}</strong>
                            <small className={s.alert ? styles.alertText : styles.muted}>{s.note}</small>
                        </article>
                    );
                })}
            </section>

            <section className={styles.mainGrid}>
                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <h2>My Tasks</h2>
                            <p>Tasks you created or are assigned to</p>
                        </div>
                        <Link to="/my-tasks" className={styles.link}>Open My Tasks</Link>
                    </div>
                    {recentTasks.length === 0 ? (
                        <p className={styles.muted}>No tasks assigned to you yet.</p>
                    ) : (
                        <ul className={styles.taskList}>
                            {recentTasks.map((t) => {
                                const StatusIcon = statusIcon[t.status];
                                return (
                                    <li key={t._id} className={styles.taskRow}>
                                        <div className={styles.taskMain}>
                                            <span className={`${styles.taskIcon} ${styles[statusVariant[t.status]]}`}>
                                                {StatusIcon && <StatusIcon aria-hidden="true" />}
                                            </span>
                                            <div className={styles.taskText}>
                                                <strong>{t.title}</strong>
                                                <small>{t.project?.name || '—'}</small>
                                            </div>
                                        </div>
                                        <div className={styles.taskMeta}>
                                            <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                                            <Badge variant={statusVariant[t.status]}>{t.status}</Badge>
                                            <span className={styles.date}>{formatApiDate(t.dueDate) || '—'}</span>
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>

                <div className={styles.card}>
                    <div className={styles.cardHead}>
                        <div>
                            <h2>Task Progress</h2>
                            <p>Completion breakdown across {total} task{total === 1 ? '' : 's'}</p>
                        </div>
                    </div>
                    <div className={styles.donutWrap}>
                        <svg viewBox="0 0 120 120" className={styles.donut} role="img" aria-label={`${completionRate}% completed`}>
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
                            <strong>{completionRate}%</strong>
                            <span>Completed</span>
                        </div>
                    </div>
                    <ul className={styles.legend}>
                        {donut.map((seg) => (
                            <li key={seg.label}>
                                <span className={styles.dot} style={{ background: seg.color }} />
                                {seg.label}
                                <span>{seg.count} task{seg.count === 1 ? '' : 's'} ({seg.pct}%)</span>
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
                    <Link to="/my-tasks" className={styles.link}>View All Tasks</Link>
                </div>
                {deadlines.length === 0 ? (
                    <p className={styles.muted}>No deadlines in the next 7 days.</p>
                ) : (
                    <div className={styles.tableCard}>
                        <div className={styles.tableWrap}>
                        <table className={styles.table}>
                            <colgroup>
                                <col />
                                <col className={styles.colProject} />
                                <col className={styles.colPriority} />
                                <col className={styles.colDue} />
                            </colgroup>
                            <thead>
                                <tr>
                                    <th>Task</th>
                                    <th>Project</th>
                                    <th>Priority</th>
                                    <th>Due Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {deadlinePageItems.map((d) => {
                                    const iso = dueISOOf(d);
                                    const urgent = iso <= tomorrowISO;
                                    return (
                                        <tr key={d._id}>
                                            <td className={styles.taskTitle}>{d.title}</td>
                                            <td className={styles.projectName}>{d.project?.name || '—'}</td>
                                            <td>
                                                <Badge variant={priorityVariant[d.priority]}>{d.priority}</Badge>
                                            </td>
                                            <td>
                                                <span className={urgent ? styles.urgent : styles.muted}>
                                                    {dueLabelOf(iso, todayISO, tomorrowISO)}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                        </div>
                        <Pagination
                            page={deadlinePage}
                            pageCount={deadlinePageCount}
                            total={deadlineTotal}
                            pageSize={deadlinePageSize}
                            onPageChange={setDeadlinePage}
                            itemLabel="tasks"
                        />
                    </div>
                )}
            </section>
        </AppLayout>
    );
}
