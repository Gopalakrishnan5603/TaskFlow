import { useEffect, useMemo, useRef, useState } from 'react';
import { FiChevronDown, FiX } from 'react-icons/fi';
import Modal from './Modal';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiGet, apiPatch, apiPost } from '../utils/api';
import fs from '../styles/forms.module.css';
import btn from '../styles/buttons.module.css';
import styles from './ProjectFormModal.module.css';

const STATUSES = ['Active', 'Nearly Done', 'Ongoing', 'Completed'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const initialsOf = (user) =>
    user?.name
        ?.split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .slice(0, 2)
        .join('')
        .toUpperCase() || '?';

const dateValue = (value) => (value ? String(value).slice(0, 10) : '');

const buildInitialForm = (project) =>
    project
        ? {
            name: project.name || '',
            description: project.description || '',
            status: project.status || 'Active',
            startDate: dateValue(project.startDate),
            deadline: dateValue(project.deadline),
            priority: project.priority || 'Medium',
        }
        : {
            name: '',
            description: '',
            status: 'Active',
            startDate: '',
            deadline: '',
            priority: 'Medium',
        };

export default function ProjectFormModal({ project = null, onClose, onSaved }) {
    const isEdit = Boolean(project);
    const { user } = useAuth();
    const { showToast } = useToast();

    const [form, setForm] = useState(() => buildInitialForm(project));
    const [memberIds, setMemberIds] = useState(() =>
        (project?.members || [])
            .map((member) => String(member._id ?? member))
            .filter((id) => id !== String(user?._id))
    );
    const [users, setUsers] = useState([]);
    const [usersLoading, setUsersLoading] = useState(true);
    const [usersError, setUsersError] = useState('');
    const [memberSearch, setMemberSearch] = useState('');
    const [membersOpen, setMembersOpen] = useState(false);
    const memberRef = useRef(null);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        apiGet('/users')
            .then((res) => {
                if (active) setUsers(res.data || []);
            })
            .catch((err) => {
                if (active) setUsersError(err.message || 'Unable to load users.');
            })
            .finally(() => {
                if (active) setUsersLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    // Close the member dropdown when clicking outside it.
    useEffect(() => {
        if (!membersOpen) return undefined;
        const handleClickOutside = (event) => {
            if (memberRef.current && !memberRef.current.contains(event.target)) {
                setMembersOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [membersOpen]);

    const candidateUsers = useMemo(() => {
        const term = memberSearch.trim().toLowerCase();
        return users
            .filter((candidate) => String(candidate._id) !== String(user?._id))
            .filter(
                (candidate) =>
                    !term || `${candidate.name} ${candidate.email}`.toLowerCase().includes(term)
            );
    }, [users, user, memberSearch]);

    const selectedMembers = useMemo(() => {
        const fallback = new Map(
            (project?.members || []).map((member) => [String(member._id ?? member), member])
        );
        return memberIds
            .map((id) => users.find((candidate) => String(candidate._id) === id) || fallback.get(id))
            .filter(Boolean);
    }, [memberIds, users, project]);

    const handleChange = (event) => {
        const { name, value } = event.target;
        setForm((prev) => ({ ...prev, [name]: value }));
        setError('');
    };

    const toggleMember = (id) => {
        setMemberIds((prev) =>
            prev.includes(id) ? prev.filter((memberId) => memberId !== id) : [...prev, id]
        );
        setError('');
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.name.trim()) {
            setError('Project name is required.');
            return;
        }
        if (form.startDate && form.deadline && form.deadline < form.startDate) {
            setError('Deadline must be on or after the start date.');
            return;
        }

        setSaving(true);
        try {
            const payload = {
                name: form.name.trim(),
                description: form.description.trim(),
                status: form.status,
                priority: form.priority,
                startDate: form.startDate || null,
                deadline: form.deadline || null,
                members: memberIds,
            };
            const res = isEdit
                ? await apiPatch(`/projects/${project._id}`, payload)
                : await apiPost('/projects', payload);

            showToast(isEdit ? 'Project updated successfully.' : 'Project created successfully.', {
                type: 'success',
                title: isEdit ? 'Project saved' : 'Project created',
            });
            onSaved?.(res.data);
            onClose();
        } catch (err) {
            setError(err.message || 'Unable to save the project.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            title={isEdit ? 'Edit Project' : 'Create Project'}
            onClose={onClose}
            footer={
                <>
                    <button type="button" className={`${btn.btn} ${btn.ghost}`} onClick={onClose} disabled={saving}>
                        Cancel
                    </button>
                    <button
                        type="submit"
                        form="project-form"
                        className={`${btn.btn} ${btn.primary}`}
                        disabled={saving}
                    >
                        {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Project'}
                    </button>
                </>
            }
        >
            <form id="project-form" className={styles.form} onSubmit={handleSubmit}>
                <div className={fs.group}>
                    <label htmlFor="projectName" className={fs.label}>Project name</label>
                    <input
                        id="projectName"
                        name="name"
                        className={fs.field}
                        value={form.name}
                        onChange={handleChange}
                        maxLength={120}
                        placeholder="e.g. Website Redesign"
                        required
                        autoFocus
                    />
                </div>

                <div className={fs.group}>
                    <label htmlFor="projectDescription" className={fs.label}>Project description</label>
                    <textarea
                        id="projectDescription"
                        name="description"
                        className={styles.textarea}
                        value={form.description}
                        onChange={handleChange}
                        maxLength={500}
                        rows={3}
                        placeholder="What is this project about?"
                    />
                </div>

                <div className={fs.group}>
                    <label htmlFor="projectStatus" className={fs.label}>Project status</label>
                    <select
                        id="projectStatus"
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

                <div className={styles.grid2}>
                    <div className={fs.group}>
                        <label htmlFor="projectStartDate" className={fs.label}>Start date</label>
                        <input
                            id="projectStartDate"
                            name="startDate"
                            type="date"
                            className={fs.field}
                            value={form.startDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className={fs.group}>
                        <label htmlFor="projectDeadline" className={fs.label}>Deadline</label>
                        <input
                            id="projectDeadline"
                            name="deadline"
                            type="date"
                            className={fs.field}
                            value={form.deadline}
                            onChange={handleChange}
                            min={form.startDate || undefined}
                            required
                        />
                    </div>
                </div>

                <fieldset className={styles.fieldset}>
                    <legend className={fs.label}>Priority</legend>
                    <div className={styles.radioRow}>
                        {PRIORITIES.map((priority) => (
                            <label key={priority} className={styles.radio}>
                                <input
                                    type="radio"
                                    name="priority"
                                    value={priority}
                                    checked={form.priority === priority}
                                    onChange={handleChange}
                                />
                                {priority}
                            </label>
                        ))}
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={fs.label}>Team members</legend>
                    <p className={styles.memberHint}>You are added automatically as the project owner.</p>

                    <div className={styles.memberSelect} ref={memberRef}>
                        <button
                            type="button"
                            className={styles.memberTrigger}
                            onClick={() => setMembersOpen((open) => !open)}
                            aria-haspopup="listbox"
                            aria-expanded={membersOpen}
                        >
                            <span className={styles.memberTriggerText}>
                                {memberIds.length === 0
                                    ? 'Select team members'
                                    : `${memberIds.length} member${memberIds.length === 1 ? '' : 's'} selected`}
                            </span>
                            <FiChevronDown
                                className={`${styles.chevron} ${membersOpen ? styles.chevronOpen : ''}`}
                                aria-hidden="true"
                            />
                        </button>

                        {selectedMembers.length > 0 && (
                            <div className={styles.chipList}>
                                {selectedMembers.map((member) => (
                                    <span key={member._id} className={styles.chip}>
                                        {member.name}
                                        <button
                                            type="button"
                                            className={styles.chipRemove}
                                            onClick={() => toggleMember(String(member._id))}
                                            aria-label={`Remove ${member.name}`}
                                        >
                                            <FiX aria-hidden="true" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                        )}

                        {membersOpen && (
                            <div className={styles.memberDropdown} role="listbox" aria-multiselectable="true">
                                <input
                                    type="search"
                                    className={fs.field}
                                    placeholder="Search by name or email…"
                                    value={memberSearch}
                                    onChange={(event) => setMemberSearch(event.target.value)}
                                    autoFocus
                                />

                                {usersLoading && <p className={styles.memberNote}>Loading users…</p>}
                                {!usersLoading && usersError && <p className={fs.error}>{usersError}</p>}
                                {!usersLoading && !usersError && candidateUsers.length === 0 && (
                                    <p className={styles.memberNote}>No users available.</p>
                                )}

                                {!usersLoading && !usersError && candidateUsers.length > 0 && (
                                    <ul className={styles.userList}>
                                        {candidateUsers.map((candidate) => (
                                            <li key={candidate._id}>
                                                <label className={styles.userOption}>
                                                    <input
                                                        type="checkbox"
                                                        checked={memberIds.includes(String(candidate._id))}
                                                        onChange={() => toggleMember(String(candidate._id))}
                                                    />
                                                    <span className={styles.userAvatar}>{initialsOf(candidate)}</span>
                                                    <span className={styles.userText}>
                                                        <strong>{candidate.name}</strong>
                                                        <small>{candidate.email}</small>
                                                    </span>
                                                </label>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        )}
                    </div>
                </fieldset>

                {error && <p className={fs.error}>{error}</p>}
            </form>
        </Modal>
    );
}
