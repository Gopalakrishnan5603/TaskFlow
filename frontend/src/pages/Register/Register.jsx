import { useState } from 'react';
import { Form } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { FiLock, FiMail, FiRepeat, FiTrendingUp } from 'react-icons/fi';
import AuthLayout from '../../layouts/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import fs from '../../styles/forms.module.css';
import styles from './Register.module.css';

const projectProgress = [
    { name: 'Website Redesign', pct: 70, color: 'var(--color-primary)' },
    { name: 'Mobile App Development', pct: 50, color: 'var(--color-info)' },
    { name: 'Portfolio Website', pct: 92, color: 'var(--color-success)' },
];

function ProgressCard() {
    return (
        <div>
            <div className={styles.cardHeader}>
                <div className={styles.cardTitle}>
                    <strong>Project Progress Overview</strong>
                    <span>5 active projects tracked automatically</span>
                </div>
                <div className={styles.cardIcon}><FiTrendingUp aria-hidden="true" /></div>
            </div>
            <div className={styles.stack}>
                {projectProgress.map((p) => (
                    <div key={p.name} className={styles.projectRow}>
                        <div className={styles.projectTop}><span>{p.name}</span><span>{p.pct}%</span></div>
                        <div className={styles.track}><div className={styles.fill} style={{ width: `${p.pct}%`, background: p.color }} /></div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default function Register() {
    const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
    const [show, setShow] = useState({ password: false, confirm: false });
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { register } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();

    const handleChange = (e) => {
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim() || !form.password || !form.confirm) {
            const msg = 'Please fill in all required fields.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }
        if (form.password !== form.confirm) {
            const msg = 'Passwords do not match.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }
        if (form.password.length < 8 || !/\d/.test(form.password)) {
            const msg = 'Password must be at least 8 characters and include a number.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            await register({ name: form.name, email: form.email, password: form.password });
            showToast('Successfully registered. Please sign in to continue.', { type: 'success', title: 'Account created' });
            navigate('/login', { replace: true });
        } catch (err) {
            const msg = err.message || 'Unable to create account. Please try again.';
            setError(msg);
            showToast(msg, { type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            headerRight={<span>Free 14-day Pro trial</span>}
            visualPill="Built for Focus"
            headline="Everything in one calm dashboard."
            subtext="Switch effortlessly between List, Kanban Board, and Monthly Calendar views without losing context."
            visual={<ProgressCard />}
        >
            <h1 className={fs.title}>Create Your Account</h1>
            <p className={fs.subtitle}>Get organized, stay focused, and make every day productive.</p>

            <Form onSubmit={handleSubmit} className={fs.form}>
                <Form.Group controlId="regName" className={fs.group}>
                    <Form.Label className={fs.label}>Full Name</Form.Label>
                    <Form.Control name="name" value={form.name} onChange={handleChange} placeholder="Alex Rivera" className={fs.field} required />
                </Form.Group>

                <Form.Group controlId="regEmail" className={fs.group}>
                    <Form.Label className={fs.label}>Email Address</Form.Label>
                    <div className={fs.inputWrap}>
                        <span className={fs.icon}><FiMail aria-hidden="true" /></span>
                        <Form.Control type="email" name="email" value={form.email} onChange={handleChange} placeholder="alex@taskflow.io" className={`${fs.field} ${fs.hasIcon}`} required />
                    </div>
                </Form.Group>

                <Form.Group controlId="regPassword" className={fs.group}>
                    <Form.Label className={fs.label}>Password</Form.Label>
                    <div className={fs.inputWrap}>
                        <span className={fs.icon}><FiLock aria-hidden="true" /></span>
                        <Form.Control type={show.password ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Minimum 8 characters" className={`${fs.field} ${fs.hasIcon} ${fs.hasEye}`} required />
                        <button type="button" className={fs.eye} onClick={() => setShow((s) => ({ ...s, password: !s.password }))}>{show.password ? 'Hide' : 'Show'}</button>
                    </div>
                    <p className={fs.hint}>Use at least 8 characters with one number.</p>
                </Form.Group>

                <Form.Group controlId="regConfirm" className={fs.group}>
                    <Form.Label className={fs.label}>Confirm Password</Form.Label>
                    <div className={fs.inputWrap}>
                        <span className={fs.icon}><FiRepeat aria-hidden="true" /></span>
                        <Form.Control type={show.confirm ? 'text' : 'password'} name="confirm" value={form.confirm} onChange={handleChange} placeholder="Re-enter your password" className={`${fs.field} ${fs.hasIcon} ${fs.hasEye}`} required />
                        <button type="button" className={fs.eye} onClick={() => setShow((s) => ({ ...s, confirm: !s.confirm }))}>{show.confirm ? 'Hide' : 'Show'}</button>
                    </div>
                </Form.Group>

                {error && <p className={fs.error}>{error}</p>}
                <button type="submit" className={fs.submit} disabled={submitting}>{submitting ? 'Creating Account...' : 'Create Account'}</button>
            </Form>

            <p className={fs.footerText}>
                Already have an account? <Link to="/login" className={fs.link}>Sign In</Link>
            </p>
        </AuthLayout>
    );
}