import { useMemo, useState } from 'react';
import { Form } from 'react-bootstrap';
import { FiEdit2, FiEye, FiSearch, FiTrash2 } from 'react-icons/fi';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import Pagination from '../../components/Pagination';
import { usePagination } from '../../hooks/usePagination';
import { formatApiDate, toISO } from '../../utils/calender';
import fs from '../../styles/forms.module.css';
import styles from './MyTasksList.module.css';

const nameOf = (person) => person?.name || 'Unassigned';

export default function TaskListView({ tasks, canManage = () => false, onView, onEdit, onDelete }) {
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('All');
    const [priority, setPriority] = useState('All');
    const [sort, setSort] = useState('soonest');

    const todayISO = toISO(new Date());

    const rows = useMemo(() => {
        const term = search.trim().toLowerCase();
        return tasks
            .filter((task) => {
                if (!term) return true;
                const haystack = `${task.title} ${task.project?.name || ''} ${task.assignee?.name || ''}`;
                return haystack.toLowerCase().includes(term);
            })
            .filter((task) => status === 'All' || task.status === status)
            .filter((task) => priority === 'All' || task.priority === priority)
            .sort((a, b) =>
                sort === 'soonest'
                    ? String(a.dueDate).localeCompare(String(b.dueDate))
                    : String(b.dueDate).localeCompare(String(a.dueDate))
            );
    }, [tasks, search, status, priority, sort]);

    const {
        pageItems,
        page,
        pageCount,
        total,
        pageSize,
        setPage,
        reset: resetPage,
    } = usePagination(rows);

    return (
        <>
            <section className={styles.toolbar}>
                <div className={`${fs.inputWrap} ${styles.search}`}>
                    <span className={fs.icon}><FiSearch aria-hidden="true" /></span>
                    <Form.Control
                        type="search"
                        placeholder="Search tasks..."
                        value={search}
                        onChange={(event) => {
                            setSearch(event.target.value);
                            resetPage();
                        }}
                        className={`${fs.field} ${fs.hasIcon}`}
                    />
                </div>
                <Form.Select value={status} onChange={(event) => { setStatus(event.target.value); resetPage(); }} className={`${fs.field} ${fs.select} ${styles.filter}`}>
                    <option value="All">All Statuses</option>
                    <option>To Do</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                </Form.Select>
                <Form.Select value={priority} onChange={(event) => { setPriority(event.target.value); resetPage(); }} className={`${fs.field} ${fs.select} ${styles.filter}`}>
                    <option value="All">All Priorities</option>
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                </Form.Select>
                <Form.Select value={sort} onChange={(event) => { setSort(event.target.value); resetPage(); }} className={`${fs.field} ${fs.select} ${styles.filter}`}>
                    <option value="soonest">Due Date: Soonest</option>
                    <option value="latest">Due Date: Latest</option>
                </Form.Select>
            </section>

            <section className={styles.tableCard}>
                <div className={styles.tableScroll}>
                    <table className={styles.table}>
                        <colgroup>
                            <col />
                            <col className={styles.colProject} />
                            <col className={styles.colAssignee} />
                            <col className={styles.colPriority} />
                            <col className={styles.colStatus} />
                            <col className={styles.colDue} />
                            <col className={styles.colActions} />
                        </colgroup>
                        <thead>
                            <tr>
                                <th>Task Name</th>
                                <th>Project</th>
                                <th>Assignee</th>
                                <th>Priority</th>
                                <th>Status</th>
                                <th>Due Date</th>
                                <th className={styles.actionsCol}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {pageItems.map((task) => {
                                const dueISO = task.dueDate ? String(task.dueDate).slice(0, 10) : '';
                                const overdue = dueISO && dueISO < todayISO && task.status !== 'Completed';
                                return (
                                    <tr key={task._id}>
                                        <td className={styles.titleCell}>{task.title}</td>
                                        <td className={styles.muted}>{task.project?.name || '—'}</td>
                                        <td className={styles.muted}>{nameOf(task.assignee)}</td>
                                        <td><Badge variant={priorityVariant[task.priority]}>{task.priority}</Badge></td>
                                        <td><Badge variant={statusVariant[task.status]}>{task.status}</Badge></td>
                                        <td className={overdue ? styles.overdue : styles.muted}>
                                            {formatApiDate(task.dueDate) || '—'}
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <button type="button" onClick={() => onView(task)} aria-label={`View ${task.title}`} title="View task">
                                                    <FiEye aria-hidden="true" />
                                                </button>
                                                {canManage(task) && (
                                                    <button type="button" onClick={() => onEdit(task)} aria-label={`Edit ${task.title}`} title="Edit task">
                                                        <FiEdit2 aria-hidden="true" />
                                                    </button>
                                                )}
                                                {canManage(task) && (
                                                    <button type="button" onClick={() => onDelete(task)} aria-label={`Delete ${task.title}`} title="Delete task">
                                                        <FiTrash2 aria-hidden="true" />
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                            {rows.length === 0 && (
                                <tr><td colSpan={7} className={styles.empty}>No tasks match your filters.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <Pagination
                    page={page}
                    pageCount={pageCount}
                    total={total}
                    pageSize={pageSize}
                    onPageChange={setPage}
                    itemLabel="tasks"
                />
            </section>
        </>
    );
}
