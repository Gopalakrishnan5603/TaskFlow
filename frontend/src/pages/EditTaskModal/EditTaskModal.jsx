import { useState } from 'react';
import { Modal, Form } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Badge from '../../components/Badge';
import { projects } from '../../data/mockData';
import fs from '../../styles/forms.module.css';
import styles from './EditTaskModal.module.css';

const mode = 'create'; // 'create' | 'edit'

const emptyTask = {
    title: '',
    description: '',
    project: projects[0].name,
    dueDate: '2026-12-12',
    priority: 'Medium',
    status: 'To Do',
};

export default function EditTaskModal() {
    const navigate = useNavigate();
    const [open, setOpen] = useState(true);
    const [form, setForm] = useState(emptyTask);
    const isEdit = mode === 'edit';

    const close = () => {
        setOpen(false);
        navigate('/my-tasks');
    };

    const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

    const handleSubmit = (e) => {
        e.preventDefault();
        // TODO: save the task, then close
        close();
    };

    return (
        <>
            <div className={styles.placeholder} />

            <Modal show={open} onHide={close} centered dialogClassName={styles.dialog} contentClassName={styles.content}>
                <Form onSubmit={handleSubmit}>
                    <Modal.Header className={styles.header}>
                        <div>
                            <Modal.Title className={styles.title}>{isEdit ? 'Edit Task' : 'Create New Task'}</Modal.Title>
                            <p className={styles.subtitle}>Fill in the task details and assign a priority and deadline.</p>
                        </div>
                        <div className={styles.headerActions}>
                            <Badge variant="neutral">Edit Mode</Badge>
                            <button type="button" className={styles.close} onClick={close} aria-label="Close">✕</button>
                        </div>
                    </Modal.Header>

                    <Modal.Body className={styles.body}>
                        <Form.Group controlId="taskTitle" className={fs.group}>
                            <Form.Label className={fs.label}>Task Title</Form.Label>
                            <Form.Control name="title" value={form.title} onChange={handleChange} placeholder="e.g., Audit hero typography & responsive grid" className={fs.field} required />
                        </Form.Group>

                        <Form.Group controlId="taskDescription" className={fs.group}>
                            <Form.Label className={fs.label}>Description</Form.Label>
                            <Form.Control as="textarea" rows={3} name="description" value={form.description} onChange={handleChange} placeholder="Add acceptance criteria, links, or notes..." className={`${fs.field} ${styles.textarea}`} />
                        </Form.Group>

                        <div className={styles.grid2}>
                            <Form.Group controlId="taskProject" className={fs.group}>
                                <Form.Label className={fs.label}>Project</Form.Label>
                                <Form.Select name="project" value={form.project} onChange={handleChange} className={`${fs.field} ${fs.select}`}>
                                    {projects.map((p) => <option key={p.id} value={p.name}>{p.name}</option>)}
                                </Form.Select>
                            </Form.Group>

                            <Form.Group controlId="taskDue" className={fs.group}>
                                <Form.Label className={fs.label}>Due Date</Form.Label>
                                <Form.Control type="date" name="dueDate" value={form.dueDate} onChange={handleChange} className={fs.field} />
                            </Form.Group>

                            <Form.Group controlId="taskPriority" className={fs.group}>
                                <Form.Label className={fs.label}>Priority</Form.Label>
                                <Form.Select name="priority" value={form.priority} onChange={handleChange} className={`${fs.field} ${fs.select}`}>
                                    <option>High</option>
                                    <option>Medium</option>
                                    <option>Low</option>
                                </Form.Select>
                            </Form.Group>

                            <Form.Group controlId="taskStatus" className={fs.group}>
                                <Form.Label className={fs.label}>Status</Form.Label>
                                <Form.Select name="status" value={form.status} onChange={handleChange} className={`${fs.field} ${fs.select}`}>
                                    <option>To Do</option>
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                </Form.Select>
                            </Form.Group>
                        </div>
                    </Modal.Body>

                    <Modal.Footer className={styles.footer}>
                        <button type="button" className={styles.ghost} onClick={close}>Cancel</button>
                        <button type="submit" className={styles.primary}>{isEdit ? 'Save Changes' : 'Create Task'}</button>
                    </Modal.Footer>
                </Form>
            </Modal>
        </>
    );
}