import { useState } from 'react';
import ViewSwitcher from '../../components/ViewSwitcher';
import { tasks } from '../../data/mockData';
import { buildMonthGrid, monthLabel, toISO, TODAY } from '../../utils/calender';
import styles from './MyTasksCalendar.module.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const priorityClass = { High: 'high', Medium: 'medium', Low: 'low' };
const todayISO = toISO(TODAY);

export default function MyTasksCalendar() {
    const [cursor, setCursor] = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
    const cells = buildMonthGrid(cursor.getFullYear(), cursor.getMonth());
    const shiftMonth = (n) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + n, 1));

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>My Tasks</h1>
                    <p>View tasks plotted by their scheduled due dates.</p>
                </div>
                <ViewSwitcher active="calendar" />
            </header>

            <section className={styles.calendar}>
                <div className={styles.calHead}>
                    <h2>{monthLabel(cursor)}</h2>
                    <div className={styles.nav}>
                        <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button>
                        <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">›</button>
                        <button type="button" className={styles.todayBtn} onClick={() => setCursor(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1))}>Today</button>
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
                            <div key={iso} className={`${styles.cell} ${inMonth ? '' : styles.outside}`}>
                                <span className={`${styles.day} ${iso === todayISO ? styles.today : ''}`}>{date.getDate()}</span>
                                <div className={styles.chips}>
                                    {dayTasks.slice(0, 2).map((t) => (
                                        <span key={t.id} title={t.title} className={`${styles.chip} ${styles[priorityClass[t.priority]]}`}>{t.title}</span>
                                    ))}
                                    {dayTasks.length > 2 && <span className={styles.more}>+{dayTasks.length - 2} more</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>
        </>
    );
}