import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Badge, { priorityVariant, statusVariant } from '../../components/Badge';
import ProjectFormModal from '../../components/ProjectFormModal';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import { useAuth } from '../../context/AuthContext';
import { useProjects } from '../../context/ProjectsContext';
import { useToast } from '../../context/ToastContext';
import { apiDelete, apiGet, apiPost } from '../../utils/api';
import { formatApiDate } from '../../utils/calender';
import fs from '../../styles/forms.module.css';
import btn from '../../styles/buttons.module.css';
import styles from './ProjectDetails.module.css';

const initialsOf = (user) =>
    user?.name
        ?.split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?';

export default function ProjectDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { showToast } = useToast();
    const { refresh: refreshProjects } = useProjects();

    const [project, setProject] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [membersOpen, setMembersOpen] = useState(false);

    useEffect(() => {
        let active = true;

        apiGet(`/projects/${id}`)
            .then((res) => {
                if (active) setProject(res.data);
            })
            .catch((err) => {
                if (active) setError(err.message || 'Unable to load this project.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [id]);

    const isOwner = project && String(project.owner?._id ?? project.owner) === String(user?._id);
    const allMembers = useMemo(
        () => [project?.owner, ...(project?.members || [])].filter(Boolean),
        [project]
    );

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await apiDelete(`/projects/${id}`);
            showToast('Project deleted successfully.', { type: 'success', title: 'Project removed' });
            await refreshProjects().catch(() => {});
            navigate('/projects', { replace: true });
        } catch (err) {
            showToast(err.message || 'Unable to delete the project.', { type: 'error' });
            setDeleting(false);
            setConfirmDelete(false);
        }
    };

    const handleSaved = (saved) => {
        setProject(saved);
        refreshProjects().catch(() => {});
    };

    if (loading) return <p className={styles.state}>Loading project…</p>;

    if (error || !project) {
        return (
            <div className={styles.stateCard}>
                <h2>Project not found</h2>
                <p>{error || 'This project does not exist or you no longer have access to it.'}</p>
                <Link to="/projects" className={`${btn.btn} ${btn.primary}`}>Back to projects</Link>
            </div>
        );
    }

    const ownerId = String(project.owner?._id ?? project.owner);

    return (
        <>
            <nav className={styles.crumbs}>
                <Link to="/projects">Projects</Link>
                <span>›</span>
                <strong>{project.name}</strong>
            </nav>

            <section className={styles.hero}>
                <div className={styles.heroTop}>
                    <div className={styles.heroInfo}>
                        <span className={`${styles.icon} ${styles[project.tone] || styles.primary}`}>
                            {project.icon || '▭'}
                        </span>
                        <div>
                            <div className={styles.nameRow}>
                                <h1>{project.name}</h1>
                                <Badge variant={statusVariant[project.status]}>{project.status}</Badge>
                            </div>
                            <p>{project.description || 'No description provided.'}</p>
                        </div>
                    </div>

                    {isOwner && (
                        <div className={styles.heroActions}>
                            <button
                                type="button"
                                className={`${btn.btn} ${btn.ghost}`}
                                onClick={() => setEditing(true)}
                            >
                                ✎ Edit Project
                            </button>
                            <button
                                type="button"
                                className={`${btn.btn} ${btn.dangerGhost}`}
                                onClick={() => setConfirmDelete(true)}
                            >
                                Delete
                            </button>
                        </div>
                    )}
                </div>

                <div className={styles.stats}>
                    <div className={styles.stat}>
                        <span>Members</span>
                        <strong>{allMembers.length}</strong>
                    </div>
                    <div className={styles.stat}>
                        <span>Priority</span>
                        <strong className={styles.statText}>
                            <Badge variant={priorityVariant[project.priority || 'Medium']}>
                                {project.priority || 'Medium'}
                            </Badge>
                        </strong>
                    </div>
                    <div className={styles.stat}>
                        <span>Start date</span>
                        <strong className={styles.statText}>{formatApiDate(project.startDate) || '—'}</strong>
                    </div>
                    <div className={styles.stat}>
                        <span>Deadline</span>
                        <strong className={styles.statText}>{formatApiDate(project.deadline) || '—'}</strong>
                    </div>
                </div>
            </section>

            <section className={styles.card}>
                <div className={styles.cardHead}>
                    <div>
                        <h2>Project Members</h2>
                        <span className={styles.cardSub}>People with access to this project.</span>
                    </div>
                    {isOwner && (
                        <button
                            type="button"
                            className={`${btn.btn} ${btn.ghost} ${btn.small}`}
                            onClick={() => setMembersOpen(true)}
                        >
                            + Add Members
                        </button>
                    )}
                </div>

                <ul className={styles.memberList}>
                    {allMembers.map((member) => {
                        const isProjectOwner = String(member._id) === ownerId;
                        return (
                            <li key={member._id} className={styles.memberRow}>
                                <span className={styles.memberAvatar}>{initialsOf(member)}</span>
                                <div className={styles.memberInfo}>
                                    <strong>{member.name}</strong>
                                    <small>{member.email}</small>
                                </div>
                                <Badge variant={isProjectOwner ? 'primary' : 'neutral'}>
                                    {isProjectOwner ? 'Owner' : 'Member'}
                                </Badge>
                            </li>
                        );
                    })}
                </ul>
            </section>

            {editing && (
                <ProjectFormModal
                    project={project}
                    onClose={() => setEditing(false)}
                    onSaved={handleSaved}
                />
            )}

            {confirmDelete && (
                <ConfirmDialog
                    title="Delete project?"
                    message={`Are you sure you want to delete “${project.name}”? This will also remove its tasks.`}
                    confirmLabel="Delete"
                    onConfirm={handleDelete}
                    onCancel={() => setConfirmDelete(false)}
                    busy={deleting}
                    danger
                />
            )}

            {membersOpen && (
                <AddMembersModal
                    project={project}
                    onClose={() => setMembersOpen(false)}
                    onAdded={handleSaved}
                />
            )}
        </>
    );
}

function AddMembersModal({ project, onClose, onAdded }) {
    const { showToast } = useToast();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState([]);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        apiGet('/users')
            .then((res) => {
                if (active) setUsers(res.data || []);
            })
            .catch((err) => {
                if (active) setError(err.message || 'Unable to load users.');
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    const existingIds = useMemo(() => {
        const ids = new Set();
        if (project.owner?._id) ids.add(String(project.owner._id));
        (project.members || []).forEach((member) => ids.add(String(member._id)));
        return ids;
    }, [project]);

    const candidates = useMemo(() => {
        const term = search.trim().toLowerCase();
        return users
            .filter((user) => !existingIds.has(String(user._id)))
            .filter((user) => !term || `${user.name} ${user.email}`.toLowerCase().includes(term));
    }, [users, existingIds, search]);

    const toggle = (userId) => {
        setSelected((prev) =>
            prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
        );
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!selected.length) {
            setError('Select at least one person to add.');
            return;
        }

        setSaving(true);
        setError('');
        try {
            const res = await apiPost(`/projects/${project._id}/members`, { members: selected });
            showToast('Members added successfully.', { type: 'success', title: 'Members updated' });
            onAdded(res.data);
            onClose();
        } catch (err) {
            setError(err.message || 'Unable to add members.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            title="Add Project Members"
            onClose={onClose}
            footer={
                <>
                    <button type="button" className={`${btn.btn} ${btn.ghost}`} onClick={onClose} disabled={saving}>
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="add-members-form"
                        className={`${btn.btn} ${btn.primary}`}
                        disabled={saving || !selected.length}
                    >
                        {saving ? 'Adding…' : selected.length ? `Add ${selected.length} member${selected.length === 1 ? '' : 's'}` : 'Add Members'}
                    </button>
                </>
            }
        >
            <form id="add-members-form" className={styles.memberForm} onSubmit={handleSubmit}>
                <input
                    type="search"
                    className={fs.field}
                    placeholder="Search by name or email…"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    autoFocus
                />

                {loading && <p className={styles.muted}>Loading users…</p>}

                {!loading && error && <p className={fs.error}>{error}</p>}

                {!loading && !error && candidates.length === 0 && (
                    <p className={styles.muted}>No available users to add.</p>
                )}

                {!loading && candidates.length > 0 && (
                    <ul className={styles.userList}>
                        {candidates.map((user) => (
                            <li key={user._id}>
                                <label className={styles.userOption}>
                                    <input
                                        type="checkbox"
                                        checked={selected.includes(user._id)}
                                        onChange={() => toggle(user._id)}
                                    />
                                    <span className={styles.userAvatar}>{initialsOf(user)}</span>
                                    <span className={styles.userText}>
                                        <strong>{user.name}</strong>
                                        <small>{user.email}</small>
                                    </span>
                                </label>
                            </li>
                        ))}
                    </ul>
                )}
            </form>
        </Modal>
    );
}
