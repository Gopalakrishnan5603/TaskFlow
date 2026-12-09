import { useState } from 'react';
import { Form } from 'react-bootstrap';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FiCheckCircle, FiCircle, FiClock, FiGrid, FiLock, FiMail } from 'react-icons/fi';
import AuthLayout from '../../layouts/AuthLayout';
import Badge from '../../components/Badge';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import fs from '../../styles/forms.module.css';
import styles from './Login.module.css';

const focusItems = [
    { id: 1, title: 'Finalize Q4 design tokens', project: 'Website Redesign', icon: FiCheckCircle, tone: 'done', label: 'Completed', variant: 'success' },
    { id: 2, title: 'Review mobile navigation drawer', project: 'Mobile App Development', icon: FiClock, tone: 'progress', label: 'High', variant: 'danger' },
    { id: 3, title: 'Draft launch announcement copy', project: 'Marketing Campaign', icon: FiCircle, tone: 'todo', label: 'Medium', variant: 'warning' },
];

function FocusCard() {
    return (
        <div>
            <div className={styles.cardHeader}>
                <div className={styles.cardIcon}><FiGrid aria-hidden="true" /></div>
                <div className={styles.cardTitle}>
                    <strong>Today's Focus</strong>
                    <span>4 active tasks · 78% weekly goal</span>
                </div>
                <Badge variant="success">On Track</Badge>
            </div>
            <div className={styles.divider} />
            <ul className={styles.list}>
                {focusItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <li key={item.id} className={styles.item}>
                            <span className={`${styles.itemIcon} ${styles[item.tone]}`}><Icon aria-hidden="true" /></span>
                            <div className={styles.itemText}>
                                <strong>{item.title}</strong>
                                <small>{item.project}</small>
                            </div>
                            <Badge variant={item.variant}>{item.label}</Badge>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}

export default function Login() {
    const [form, setForm] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [remember, setRemember] = useState(true);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || '/overview';

    const handleChange = (e) => {
        setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!form.email.trim() || !form.password) {
            const msg = 'Please enter your email and password.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            await login({ email: form.email, password: form.password });
            showToast('Signed in successfully.', { type: 'success', title: 'Welcome back' });
            navigate(from, { replace: true });
        } catch (err) {
            const msg = err.message || 'Unable to sign in. Please try again.';
            setError(msg);
            showToast(msg, { type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            visualPill="Productivity Workspace"
            headline="Plan Smarter. Work Better."
            subtext="Organize daily tasks, track project milestones, and stay ahead of every deadline from one calm, centralized workspace."
            visual={<FocusCard />}
        >
            <h1 className={fs.title}>Welcome Back!</h1>
            <p className={fs.subtitle}>Your tasks are waiting. Sign in to pick up where you left off.</p>

            <Form onSubmit={handleSubmit} className={fs.form}>
                <Form.Group controlId="loginEmail" className={fs.group}>
                    <Form.Label className={fs.label}>Email Address</Form.Label>
                    <div className={fs.inputWrap}>
                        <span className={fs.icon}><FiMail aria-hidden="true" /></span>
                        <Form.Control type="email" name="email" value={form.email} onChange={handleChange} className={`${fs.field} ${fs.hasIcon}`} required />
                    </div>
                </Form.Group>

                <Form.Group controlId="loginPassword" className={fs.group}>
                    <Form.Label className={fs.label}>Password</Form.Label>
                    <div className={fs.inputWrap}>
                        <span className={fs.icon}><FiLock aria-hidden="true" /></span>
                        <Form.Control type={showPassword ? 'text' : 'password'} name="password" value={form.password} onChange={handleChange} placeholder="Enter your password" className={`${fs.field} ${fs.hasIcon} ${fs.hasEye}`} required />
                        <button type="button" className={fs.eye} onClick={() => setShowPassword((s) => !s)}>{showPassword ? 'Hide' : 'Show'}</button>
                    </div>
                </Form.Group>

                <div className={fs.row}>
                    <Form.Check type="checkbox" id="rememberMe" label="Remember me" checked={remember} onChange={(e) => setRemember(e.target.checked)} className={fs.check} />
                    <Link to="/forgot-password" className={fs.link}>Forgot password?</Link>
                </div>

                {error && <p className={fs.error}>{error}</p>}
                <button type="submit" className={fs.submit} disabled={submitting}>{submitting ? 'Signing In...' : 'Sign In'}</button>
            </Form>

            <p className={fs.footerText}>
                Don't have an account? <Link to="/register" className={fs.link}>Create Account</Link>
            </p>
        </AuthLayout>
    );
}