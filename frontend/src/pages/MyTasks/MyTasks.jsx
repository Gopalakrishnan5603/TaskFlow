import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FiPlus } from 'react-icons/fi';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import TaskFormModal from '../../components/TaskFormModal';
import ViewSwitcher from '../../components/ViewSwitcher';
import { useAuth } from '../../context/AuthContext';
import { useTasks } from '../../context/TasksContext';
import { useToast } from '../../context/ToastContext';
import { apiDelete, apiPatch } from '../../utils/api';
import { formatApiDate } from '../../utils/calender';
import btn from '../../styles/buttons.module.css';
import TaskListView from '../MyTasksList/MyTasksList';
import TaskBoardView from '../MyTasksBoard/MyTasksBoard';
import TaskCalendarView from '../MyTasksCalendar/MyTasksCalendar';
import styles from './MyTasks.module.css';

const viewFromPath = (pathname) => {
    if (pathname.endsWith('/board')) return 'board';
    if (pathname.endsWith('/calendar')) return 'calendar';
    return 'list';
};

const idOf = (value) => String(value?._id ?? value);

export default function MyTasks({ createOnMount = false }) {
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { showToast } = useToast();
    const { tasks, loading, error, refresh, setTasks } = useTasks();

    // Track the view locally so switching tabs never remounts or reloads the page.
    const [viewState, setViewState] = useState({ path: pathname, view: viewFromPath(pathname) });
    const view = viewState.path === pathname ? viewState.view : viewFromPath(pathname);
    const handleViewChange = (nextView) => setViewState({ path: pathname, view: nextView });

    const [formState, setFormState] = useState({ open: createOnMount, task: null });
    const [detailTask, setDetailTask] = useState(null);
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [reloadError, setReloadError] = useState('');

    const canManage = (task) => {
        if (!task || !user) return false;
        return (
            idOf(task.owner) === idOf(user) ||
            idOf(task.project?.owner) === idOf(user)
        );
    };

    const closeForm = () => {
        setFormState({ open: false, task: null });
        if (createOnMount) navigate('/my-tasks', { replace: true });
    };

    const reload = async () => {
        setReloadError('');
        try {
            await refresh();
        } catch (err) {
            setReloadError(err.message || 'Unable to load tasks.');
        }
    };

    const handleSaved = async () => {
        await reload();
        if (createOnMount) navigate('/my-tasks', { replace: true });
    };

    const handleStatusChange = async (task, status) => {
        setTasks((prev) => prev.map((item) => (item._id === task._id ? { ...item, status } : item)));
        try {
            const res = await apiPatch(`/tasks/${task._id}/status`, { status });
            setTasks((prev) => prev.map((item) => (item._id === task._id ? res.data : item)));
        } catch (err) {
            showToast(err.message || 'Unable to update the task.', { type: 'error' });
            reload();
        }
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await apiDelete(`/tasks/${deleteTarget._id}`);
            showToast('Task deleted successfully.', { type: 'success', title: 'Task removed' });
            setDeleteTarget(null);
            await reload();
        } catch (err) {
            showToast(err.message || 'Unable to delete the task.', { type: 'error' });
        } finally {
            setDeleting(false);
        }
    };

    const openCreate = () => setFormState({ open: true, task: null });
    const openEdit = (task) => setFormState({ open: true, task });
    const openDelete = (task) => setDeleteTarget(task);

    const displayError = reloadError || error;

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>My Tasks</h1>
                    <p>Tasks assigned to you or created by you.</p>
                </div>
                <div className={styles.headerActions}>
                    <ViewSwitcher active={view} onChange={handleViewChange} />
                    <button type="button" className={`${btn.btn} ${btn.primary}`} onClick={openCreate}>
                        <FiPlus aria-hidden="true" /> Add New Task
                    </button>
                </div>
            </header>

            {loading && <p className={styles.state}>Loading tasks…</p>}

            {!loading && displayError && (
                <div className={styles.stateCard}>
                    <h2>Could not load tasks</h2>
                    <p>{displayError}</p>
                    <button type="button" className={`${btn.btn} ${btn.primary}`} onClick={reload}>
                        Try again
                    </button>
                </div>
            )}

            {!loading && !displayError && view === 'list' && (
                <TaskListView
                    tasks={tasks}
                    canManage={canManage}
                    onView={setDetailTask}
                    onEdit={openEdit}
                    onDelete={openDelete}
                />
            )}

            {!loading && !displayError && view === 'board' && (
                <TaskBoardView tasks={tasks} onStatusChange={handleStatusChange} onView={setDetailTask} />
            )}

            {!loading && !displayError && view === 'calendar' && (
                <TaskCalendarView tasks={tasks} onView={setDetailTask} />
            )}

            {formState.open && (
                <TaskFormModal
                    task={formState.task}
                    onClose={closeForm}
                    onSaved={handleSaved}
                />
            )}

            {detailTask && (
                <Modal
                    title={detailTask.title}
                    onClose={() => setDetailTask(null)}
                    footer={
                        <>
                            <button type="button" className={`${btn.btn} ${btn.ghost}`} onClick={() => setDetailTask(null)}>
                                Close
                            </button>
                            {canManage(detailTask) && (
                                <button
                                    type="button"
                                    className={`${btn.btn} ${btn.primary}`}
                                    onClick={() => {
                                        setDetailTask(null);
                                        openEdit(detailTask);
                                    }}
                                >
                                    Edit Task
                                </button>
                            )}
                        </>
                    }
                >
                    <div className={styles.detailGrid}>
                        <div>
                            <span className={styles.detailLabel}>Project</span>
                            <strong>{detailTask.project?.name || '—'}</strong>
                        </div>
                        <div>
                            <span className={styles.detailLabel}>Assignee</span>
                            <strong>{detailTask.assignee?.name || 'Unassigned'}</strong>
                        </div>
                        <div>
                            <span className={styles.detailLabel}>Priority</span>
                            <Badge variant={priorityVariant[detailTask.priority]}>{detailTask.priority}</Badge>
                        </div>
                        <div>
                            <span className={styles.detailLabel}>Status</span>
                            <Badge variant={statusVariant[detailTask.status]}>{detailTask.status}</Badge>
                        </div>
                        <div>
                            <span className={styles.detailLabel}>Due date</span>
                            <strong>{formatApiDate(detailTask.dueDate) || '—'}</strong>
                        </div>
                        <div>
                            <span className={styles.detailLabel}>Created</span>
                            <strong>{formatApiDate(detailTask.createdAt) || '—'}</strong>
                        </div>
                    </div>
                    <p className={styles.detailDescription}>
                        {detailTask.description || 'No description provided.'}
                    </p>
                </Modal>
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete task?"
                    message={`Are you sure you want to delete “${deleteTarget.title}”?`}
                    confirmLabel="Delete"
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteTarget(null)}
                    busy={deleting}
                    danger
                />
            )}
        </>
    );
}
