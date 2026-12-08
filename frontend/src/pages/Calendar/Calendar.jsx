import { useState } from 'react';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import { tasks } from '../../data/mockData';
import { buildMonthGrid, formatDate, monthLabel, toISO, TODAY } from '../../utils/calender';
import styles from './Calendar.module.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const priorityClass = { High: 'high', Medium: 'medium', Low: 'low' };
const todayISO = toISO(TODAY);

export default function Calendar() {
    const [cursor, setCursor] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
    const [selected, setSelected] = useState(TODAY);

    const cells = buildMonthGrid(cursor.getFullYear(), cursor.getMonth());
    const selectedISO = toISO(selected);
    const selectedTasks = tasks.filter((t) => t.due === selectedISO);
    const shiftMonth = (n) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

    const goToday = () => {
        setCursor(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
        setSelected(TODAY);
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
                            <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button>
                            <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">›</button>
                            <button type="button" className={styles.todayBtn} onClick={goToday}>Today</button>
                        </div>
                    </div>

                    <div className={styles.weekdays}>
                        {weekdays.map((d) => <span key={d}>{d}</span>)}
                    </div>

                    <div className={styles.grid}>
                        {cells.map(({ date, inMonth }) => {
                            const iso = toISO(date);
                            const dayTasks = tasks.filter((t) => t.due === iso);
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
                                            <i key={t.id} className={`${styles.dot} ${styles[priorityClass[t.priority]]}`} />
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
                        <button type="button" className={styles.addBtn} aria-label="Add task">+</button>
                    </div>

                    {selectedTasks.length === 0 && <p className={styles.empty}>No tasks due on this day.</p>}

                    {selectedTasks.map((t) => (
                        <article key={t.id} className={styles.taskCard}>
                            <div className={styles.taskTop}>
                                <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                                <Badge variant={statusVariant[t.status]}>{t.status}</Badge>
                            </div>
                            <h3>{t.title}</h3>
                            <p>{t.project} · Due {formatDate(t.due)}</p>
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