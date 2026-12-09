import { useEffect, useMemo, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import { apiGet } from '../../utils/api';
import { buildMonthGrid, formatApiDate, formatDate, monthLabel, toISO } from '../../utils/calender';
import styles from './Calendar.module.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const priorityClass = { High: 'high', Medium: 'medium', Low: 'low' };

export default function Calendar() {
    const now = useMemo(() => new Date(), []);
    const [cursor, setCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
    const [selected, setSelected] = useState(now);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        apiGet('/tasks')
            .then((res) => {
                if (!active) return;
                setTasks(res.data || []);
                setError('');
            })
            .catch((err) => {
                if (active) setError(err.message || 'Unable to load tasks.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const tasksByDay = useMemo(() => {
        const map = new Map();
        tasks.forEach((task) => {
            if (!task.dueDate) return;
            const key = String(task.dueDate).slice(0, 10);
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(task);
        });
        return map;
    }, [tasks]);

    const todayISO = toISO(now);
    const cells = buildMonthGrid(cursor.getFullYear(), cursor.getMonth());
    const selectedISO = toISO(selected);
    const selectedTasks = tasksByDay.get(selectedISO) || [];
    const shiftMonth = (n) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

    const goToday = () => {
        setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
        setSelected(now);
    };

    return (
        <>
            <header className={styles.header}>
                <h1>Calendar</h1>
                <p>Keep track of your tasks and upcoming deadlines.</p>
            </header>

            <div className={styles.layout}>
                <section className={styles.calendar}>
                    <div className={styles.calHead}>
                        <h2>{monthLabel(cursor)}</h2>
                        <div className={styles.nav}>
                            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month"><FiChevronLeft aria-hidden="true" /></button>
                            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month"><FiChevronRight aria-hidden="true" /></button>
                            <button type="button" className={styles.todayBtn} onClick={goToday}>Today</button>
                        </div>
                    </div>

                    <div className={styles.weekdays}>
                        {weekdays.map((d) => <span key={d}>{d}</span>)}
                    </div>

                    <div className={styles.grid}>
                        {cells.map(({ date, inMonth }) => {
                            const iso = toISO(date);
                            const dayTasks = tasksByDay.get(iso) || [];
                            return (
                                <button
                                    key={iso}
                                    type="button"
                                    onClick={() => setSelected(date)}
                                    className={`${styles.cell} ${inMonth ? '' : styles.outside} ${iso === selectedISO ? styles.selected : ''}`}
                                >
                                    <span className={`${styles.day} ${iso === todayISO ? styles.today : ''}`}>{date.getDate()}</span>
                                    <span className={styles.dots}>
                                        {dayTasks.slice(0, 3).map((t) => (
                                            <i key={t._id} className={`${styles.dot} ${styles[priorityClass[t.priority]] || ''}`} />
                                        ))}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </section>

                <aside className={styles.panel}>
                    <div className={styles.panelHead}>
                        <div>
                            <span>Selected Date</span>
                            <strong>{formatDate(selectedISO)}</strong>
                        </div>
                    </div>

                    {loading && <p className={styles.empty}>Loading tasks…</p>}
                    {!loading && error && <p className={styles.empty}>{error}</p>}
                    {!loading && !error && selectedTasks.length === 0 && (
                        <p className={styles.empty}>No tasks due on this day.</p>
                    )}

                    {!loading && !error && selectedTasks.map((t) => (
                        <article key={t._id} className={styles.taskCard}>
                            <div className={styles.taskTop}>
                                <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                                <Badge variant={statusVariant[t.status]}>{t.status}</Badge>
                            </div>
                            <h3>{t.title}</h3>
                            <p>
                                {t.project?.name || 'No project'} · Due {formatApiDate(t.dueDate)}
                            </p>
                        </article>
                    ))}

                    <div className={styles.legend}>
                        <span><i className={`${styles.dot} ${styles.high}`} />High</span>
                        <span><i className={`${styles.dot} ${styles.medium}`} />Medium</span>
                        <span><i className={`${styles.dot} ${styles.low}`} />Low</span>
                    </div>
                </aside>
            </div>
        </>
    );
}
