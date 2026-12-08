import { useState } from 'react';
import { Form } from 'react-bootstrap';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import ViewSwitcher from '../../components/ViewSwitcher';
import { tasks } from '../../data/mockData';
import { formatDate, toISO, TODAY } from '../../utils/calender';
import fs from '../../styles/forms.module.css';
import styles from './MyTasksList.module.css';

const todayISO = toISO(TODAY);

export default function MyTasksList() {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');
    const [priority, setPriority] = useState('All');
    const [sort, setSort] = useState('soonest');

    const rows = tasks
        .filter((t) => t.title.toLowerCase().includes(search.toLowerCase()))
        .filter((t) => status === 'All' || t.status === status)
        .filter((t) => priority === 'All' || t.priority === priority)
        .sort((a, b) => (sort === 'soonest' ? a.due.localeCompare(b.due) : b.due.localeCompare(a.due)));

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>My Tasks</h1>
                    <p>Manage all your tasks and stay on top of your priorities.</p>
                </div>
                <ViewSwitcher active="list" />
            </header>

            <section className={styles.toolbar}>
                <div className={`${fs.inputWrap} ${styles.search}`}>
                    <span className={fs.icon}>⌕</span>
                    <Form.Control type="search" placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} className={`${fs.field} ${fs.hasIcon}`} />
                </div>
                <Form.Select value={status} onChange={(e) => setStatus(e.target.value)} className={`${fs.field} ${fs.select} ${styles.filter}`}>
                    <option value="All">All Statuses</option>
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                </Form.Select>
                <Form.Select value={priority} onChange={(e) => setPriority(e.target.value)} className={`${fs.field} ${fs.select} ${styles.filter}`}>
                    <option value="All">All Priorities</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                </Form.Select>
                <Form.Select value={sort} onChange={(e) => setSort(e.target.value)} className={`${fs.field} ${fs.select} ${styles.filter}`}>
                    <option value="soonest">Due Date: Soonest</option>
                    <option value="latest">Due Date: Latest</option>
                </Form.Select>
                <button type="button" className={styles.addBtn}>+ Add New Task</button>
            </section>

            <section className={styles.tableCard}>
                <div className={styles.tableScroll}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Task Name</th>
                                <th>Project</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th className={styles.actionsCol}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((t) => {
                                const overdue = t.due < todayISO && t.status !== 'Completed';
                                return (
                                    <tr key={t.id}>
                                        <td className={styles.titleCell}>{t.title}</td>
                                        <td className={styles.muted}>{t.project}</td>
                                        <td><Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge></td>
                                        <td><Badge variant={statusVariant[t.status]}>{t.status}</Badge></td>
                                        <td className={overdue ? styles.overdue : styles.muted}>{formatDate(t.due)}</td>
                                        <td>
                                            <div className={styles.actions}>
                                                <button type="button" aria-label="View task">👁</button>
                                                <button type="button" aria-label="Edit task">✎</button>
                                                <button type="button" aria-label="Delete task">🗑</button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {rows.length === 0 && (
                                <tr><td colSpan={6} className={styles.empty}>No tasks match your filters.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </>
    );
}