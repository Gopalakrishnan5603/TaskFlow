import { FiEdit2, FiEye, FiTrash2 } from 'react-icons/fi';
import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import ProjectFormModal from '../../components/ProjectFormModal';
import ConfirmDialog from '../../components/ConfirmDialog';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectsContext';
import { useToast } from '../../context/ToastContext';
import { apiDelete } from '../../utils/api';
import { formatApiDate } from '../../utils/calender';
import btn from '../../styles/buttons.module.css';
import styles from './Projects.module.css';

const initialsOf = (user) =>
    user?.name
        ?.split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?';

export default function Projects() {
    const { pathname } = useLocation();
    const { user } = useAuth();
    const { showToast } = useToast();
    const { projects, loading, error, refresh } = useProjects();
    const completedOnly = pathname === '/projects/completed';

    const [loadError, setLoadError] = useState('');
    const [formState, setFormState] = useState({ open: false, project: null });
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadProjects = async () => {
        setLoadError('');
        try {
            await refresh();
        } catch (err) {
            setLoadError(err.message || 'Unable to load projects.');
        }
    };

    const visibleProjects = useMemo(
        () => (completedOnly ? projects.filter((project) => project.status === 'Completed') : projects),
        [projects, completedOnly]
    );

    const isOwner = (project) => String(project.owner?._id ?? project.owner) === String(user?._id);

    const handleSaved = async () => {
        await loadProjects();
    };

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setDeleting(true);
        try {
            await apiDelete(`/projects/${deleteTarget._id}`);
            setDeleteTarget(null);
            showToast('Project deleted successfully.', { type: 'success', title: 'Project removed' });
            await loadProjects();
        } catch (err) {
            showToast(err.message || 'Unable to delete the project.', { type: 'error' });
        } finally {
            setDeleting(false);
        }
    };

    const openCreate = () => setFormState({ open: true, project: null });
    const closeForm = () => setFormState({ open: false, project: null });

    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>{completedOnly ? 'Completed Projects' : 'My Projects'}</h1>
                    <p>
                        {completedOnly
                            ? 'Projects you have marked as completed.'
                            : 'Organize your work into projects and track your progress.'}
                    </p>
                </div>
                <button type="button" className={`${btn.btn} ${btn.primary}`} onClick={openCreate}>
                    + Add New Project
                </button>
            </header>

            {loading && <p className={styles.state}>Loading projects…</p>}

            {!loading && (loadError || error) && (
                <div className={styles.stateCard}>
                    <h2>Could not load projects</h2>
                    <p>{loadError || error}</p>
                    <button type="button" className={`${btn.btn} ${btn.primary}`} onClick={loadProjects}>
                        Try again
                    </button>
                </div>
            )}

            {!loading && !loadError && !error && visibleProjects.length === 0 && (
                <div className={styles.stateCard}>
                    <span className={styles.emptyIcon}>▭</span>
                    <h2>{completedOnly ? 'No completed projects' : 'No projects yet'}</h2>
                    <p>
                        {completedOnly
                            ? 'Projects show up here once their status is set to Completed.'
                            : 'Create your first project to start organizing your tasks.'}
                    </p>
                    {!completedOnly && (
                        <button type="button" className={`${btn.btn} ${btn.primary}`} onClick={openCreate}>
                            Create your first project
                        </button>
                    )}
                </div>
            )}

            {!loading && !loadError && !error && visibleProjects.length > 0 && (
                <div className={styles.tableWrap}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Project Name</th>
                                <th>Status</th>
                                <th>Start Date</th>
                                <th>End Date</th>
                                <th>Priority</th>
                                <th>Team Members</th>
                                <th className={styles.actionsHead}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {visibleProjects.map((project) => {
                                const people = [project.owner, ...(project.members || [])].filter(Boolean);
                                const memberCount = people.length || 1;

                                return (
                                    <tr key={project._id}>
                                        <td>
                                            <div className={styles.projectCell}>
                                                <strong className={styles.projectName}>{project.name}</strong>
                                            </div>
                                        </td>
                                        <td>
                                            <Badge variant={statusVariant[project.status]}>{project.status}</Badge>
                                        </td>
                                        <td className={styles.dateCell}>{formatApiDate(project.startDate) || '—'}</td>
                                        <td className={styles.dateCell}>{formatApiDate(project.deadline) || '—'}</td>
                                        <td>
                                            <Badge variant={priorityVariant[project.priority || 'Medium']}>
                                                {project.priority || 'Medium'}
                                            </Badge>
                                        </td>
                                        <td>
                                            <div className={styles.memberCell}>
                                                <div className={styles.avatarStack}>
                                                    {people.slice(0, 3).map((person) => (
                                                        <span key={person._id} className={styles.miniAvatar} title={person.name}>
                                                            {initialsOf(person)}
                                                        </span>
                                                    ))}
                                                    {people.length > 3 && (
                                                        <span className={`${styles.miniAvatar} ${styles.miniMore}`}>
                                                            +{people.length - 3}
                                                        </span>
                                                    )}
                                                </div>
                                                <span className={styles.memberLabel}>
                                                    {memberCount} member{memberCount === 1 ? '' : 's'}
                                                </span>
                                            </div>
                                        </td>
                                        <td>
                                            <div className={styles.actions}>
                                                <Link
                                                    to={`/projects/${project._id}`}
                                                    className={styles.iconBtn}
                                                    title="View details"
                                                    aria-label={`View ${project.name}`}
                                                >
                                                    <FiEye aria-hidden="true" />
                                                </Link>
                                                {isOwner(project) && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            className={styles.iconBtn}
                                                            title="Edit project"
                                                            aria-label={`Edit ${project.name}`}
                                                            onClick={() => setFormState({ open: true, project })}
                                                        >
                                                            <FiEdit2 aria-hidden="true" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            className={`${styles.iconBtn} ${styles.iconBtnDanger}`}
                                                            title="Delete project"
                                                            aria-label={`Delete ${project.name}`}
                                                            onClick={() => setDeleteTarget(project)}
                                                        >
                                                            <FiTrash2 aria-hidden="true" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            )}

            {formState.open && (
                <ProjectFormModal project={formState.project} onClose={closeForm} onSaved={handleSaved} />
            )}

            {deleteTarget && (
                <ConfirmDialog
                    title="Delete project?"
                    message={`Are you sure you want to delete “${deleteTarget.name}”? This will also remove its tasks.`}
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
