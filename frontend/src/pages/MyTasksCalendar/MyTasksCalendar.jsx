import { useMemo, useState } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { buildMonthGrid, monthLabel, toISO } from '../../utils/calender';
import styles from './MyTasksCalendar.module.css';

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const priorityClass = { High: 'high', Medium: 'medium', Low: 'low' };

export default function TaskCalendarView({ tasks, onView }) {
    const now = new Date();
    const [cursor, setCursor] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));

    const cells = buildMonthGrid(cursor.getFullYear(), cursor.getMonth());
    const todayISO = toISO(now);
    const shiftMonth = (amount) => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + amount, 1));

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

    return (
        <section className={styles.calendar}>
            <div className={styles.calHead}>
                <h2>{monthLabel(cursor)}</h2>
                <div className={styles.nav}>
                    <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month"><FiChevronLeft aria-hidden="true" /></button>
                    <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month"><FiChevronRight aria-hidden="true" /></button>
                    <button
                        type="button"
                        className={styles.todayBtn}
                        onClick={() => setCursor(new Date(now.getFullYear(), now.getMonth(), 1))}
                    >
                        Today
                    </button>
                </div>
            </div>

            <div className={styles.weekdays}>
                {weekdays.map((day) => <span key={day}>{day}</span>)}
            </div>

            <div className={styles.grid}>
                {cells.map(({ date, inMonth }) => {
                    const iso = toISO(date);
                    const dayTasks = tasksByDay.get(iso) || [];
                    return (
                        <div key={iso} className={`${styles.cell} ${inMonth ? '' : styles.outside}`}>
                            <span className={`${styles.day} ${iso === todayISO ? styles.today : ''}`}>{date.getDate()}</span>
                            <div className={styles.chips}>
                                {dayTasks.slice(0, 2).map((task) => (
                                    <button
                                        key={task._id}
                                        type="button"
                                        title={task.title}
                                        className={`${styles.chip} ${styles[priorityClass[task.priority]] || ''}`}
                                        onClick={() => onView?.(task)}
                                    >
                                        {task.title}
                                    </button>
                                ))}
                                {dayTasks.length > 2 && <span className={styles.more}>+{dayTasks.length - 2} more</span>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}
