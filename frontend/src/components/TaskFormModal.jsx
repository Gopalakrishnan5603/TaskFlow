import { useMemo, useState } from 'react';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../context/ProjectsContext';
import { useToast } from '../context/ToastContext';
import { apiPatch, apiPost } from '../utils/api';
import { toISO } from '../utils/calender';
import fs from '../styles/forms.module.css';
import btn from '../styles/buttons.module.css';
import styles from './TaskFormModal.module.css';

const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['To Do', 'In Progress', 'Completed'];

const dateValue = (value) => (value ? String(value).slice(0, 10) : '');

const idOf = (value) => String(value?._id ?? value);

const buildInitialForm = (task, user, defaultProjectId = '') =>
    task
        ? {
            title: task.title || '',
            description: task.description || '',
            project: idOf(task.project),
            assignee: task.assignee ? idOf(task.assignee) : '',
            priority: task.priority || 'Medium',
            status: task.status || 'To Do',
            dueDate: dateValue(task.dueDate),
        }
        : {
            title: '',
            description: '',
            project: defaultProjectId ? String(defaultProjectId) : '',
            assignee: user?._id ? String(user._id) : '',
            priority: 'Medium',
            status: 'To Do',
            dueDate: toISO(new Date()),
        };

export default function TaskFormModal({
    task = null,
    defaultProjectId = '',
    onClose,
    onSaved,
}) {
    const isEdit = Boolean(task);
    const { user } = useAuth();
    const { projects } = useProjects();
    const { showToast } = useToast();

    const [form, setForm] = useState(() => buildInitialForm(task, user, defaultProjectId));
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const projectId =
        form.project ||
        (defaultProjectId && projects.some((project) => idOf(project._id) === String(defaultProjectId))
            ? String(defaultProjectId)
            : '') ||
        idOf(projects[0]?._id) ||
        '';

    const selectedProject = projects.find((project) => idOf(project._id) === projectId);

    const assignableUsers = useMemo(() => {
        if (!selectedProject) return [];
        const people = [selectedProject.owner, ...(selectedProject.members || [])].filter(Boolean);
        const unique = new Map();
        people.forEach((person) => unique.set(idOf(person), person));
        return [...unique.values()];
    }, [selectedProject]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setError('');
    };

    const handleProjectChange = (event) => {
        const nextProjectId = event.target.value;
        const nextProject = projects.find((project) => idOf(project._id) === nextProjectId);
        const people = nextProject
            ? [nextProject.owner, ...(nextProject.members || [])].filter(Boolean)
            : [];
        const meInProject = people.some((person) => idOf(person) === String(user?._id));
        const fallbackAssignee = meInProject ? String(user?._id) : idOf(people[0]?._id) || '';

        setForm((prev) => ({
            ...prev,
            project: nextProjectId,
            assignee: fallbackAssignee,
        }));
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.title.trim()) {
            setError('Task title is required.');
            return;
        }
        if (!projectId) {
            setError('Create a project first, then add tasks to it.');
            return;
        }
        if (!form.dueDate) {
            setError('A due date is required.');
            return;
        }

        setSaving(true);
        setError('');
        try {
            const payload = {
                title: form.title.trim(),
                description: form.description.trim(),
                assignee: form.assignee || null,
                priority: form.priority,
                status: form.status,
                dueDate: form.dueDate,
            };

            const res = isEdit
                ? await apiPatch(`/tasks/${task._id}`, payload)
                : await apiPost(`/projects/${projectId}/tasks`, payload);

            showToast(isEdit ? 'Task updated successfully.' : 'Task created successfully.', {
                type: 'success',
                title: isEdit ? 'Task saved' : 'Task created',
            });
            onSaved?.(res.data);
            onClose();
        } catch (err) {
            setError(err.message || 'Unable to save the task.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            title={isEdit ? 'Edit Task' : 'Create New Task'}
            onClose={onClose}
            footer={
                <>
                    <button type="button" className={`${btn.btn} ${btn.ghost}`} onClick={onClose} disabled={saving}>
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="task-form"
                        className={`${btn.btn} ${btn.primary}`}
                        disabled={saving || !projectId}
                    >
                        {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Task'}
                    </button>
                </>
            }
        >
            <form id="task-form" className={styles.form} onSubmit={handleSubmit}>
                <div className={fs.group}>
                    <label htmlFor="taskTitle" className={fs.label}>Task title</label>
                    <input
                        id="taskTitle"
                        name="title"
                        className={fs.field}
                        value={form.title}
                        onChange={handleChange}
                        maxLength={200}
                        placeholder="e.g. Audit hero typography"
                        required
                        autoFocus
                    />
                </div>

                <div className={fs.group}>
                    <label htmlFor="taskDescription" className={fs.label}>Description</label>
                    <textarea
                        id="taskDescription"
                        name="description"
                        className={styles.textarea}
                        value={form.description}
                        onChange={handleChange}
                        maxLength={2000}
                        rows={3}
                        placeholder="Add acceptance criteria, links, or notes…"
                    />
                </div>

                <div className={fs.group}>
                    <label htmlFor="taskProject" className={fs.label}>Project</label>
                    <select
                        id="taskProject"
                        name="project"
                        className={`${fs.field} ${fs.select}`}
                        value={projectId}
                        onChange={handleProjectChange}
                        disabled={isEdit || projects.length === 0}
                        required
                    >
                        {projects.length === 0 && <option value="">No projects available</option>}
                        {projects.map((project) => (
                            <option key={project._id} value={idOf(project._id)}>
                                {project.name}
                            </option>
                        ))}
                    </select>
                    {projects.length === 0 && (
                        <p className={fs.hint}>Create a project before adding tasks.</p>
                    )}
                </div>

                <div className={fs.group}>
                    <label htmlFor="taskAssignee" className={fs.label}>Assign to</label>
                    <select
                        id="taskAssignee"
                        name="assignee"
                        className={`${fs.field} ${fs.select}`}
                        value={form.assignee}
                        onChange={handleChange}
                    >
                        <option value="">Unassigned</option>
                        {assignableUsers.map((person) => (
                            <option key={person._id} value={idOf(person._id)}>
                                {person.name}
                                {idOf(person._id) === idOf(selectedProject?.owner) ? ' (owner)' : ''}
                            </option>
                        ))}
                    </select>
                </div>

                <div className={styles.grid2}>
                    <div className={fs.group}>
                        <label htmlFor="taskPriority" className={fs.label}>Priority</label>
                        <select
                            id="taskPriority"
                            name="priority"
                            className={`${fs.field} ${fs.select}`}
                            value={form.priority}
                            onChange={handleChange}
                        >
                            {PRIORITIES.map((priority) => (
                                <option key={priority} value={priority}>{priority}</option>
                            ))}
                        </select>
                    </div>

                    <div className={fs.group}>
                        <label htmlFor="taskStatus" className={fs.label}>Status</label>
                        <select
                            id="taskStatus"
                            name="status"
                            className={`${fs.field} ${fs.select}`}
                            value={form.status}
                            onChange={handleChange}
                        >
                            {STATUSES.map((status) => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className={fs.group}>
                    <label htmlFor="taskDueDate" className={fs.label}>Due date</label>
                    <input
                        id="taskDueDate"
                        name="dueDate"
                        type="date"
                        className={fs.field}
                        value={form.dueDate}
                        onChange={handleChange}
                        required
                    />
                </div>

                {error && <p className={fs.error}>{error}</p>}
            </form>
        </Modal>
    );
}
