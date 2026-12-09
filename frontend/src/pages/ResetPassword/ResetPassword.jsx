import { useState } from 'react';
import { Form } from 'react-bootstrap';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FiArrowLeft, FiLock } from 'react-icons/fi';
import AuthLayout from '../../layouts/AuthLayout';
import { apiPost } from '../../utils/api';
import { useToast } from '../../context/ToastContext';
import fs from '../../styles/forms.module.css';

function SecureCard() {
    return (
        <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <span style={{ width: 42, height: 42, borderRadius: 10, display: 'grid', placeItems: 'center', background: '#eef2ff', color: '#4f46e5' }}><FiLock aria-hidden="true" /></span>
                <div>
                    <strong>Choose a strong password</strong>
                    <p style={{ color: '#6b7280', fontSize: 13 }}>At least 8 characters and one number.</p>
                </div>
            </div>
            <p style={{ color: '#6b7280', fontSize: 13, lineHeight: 1.6 }}>
                Your reset link is single-use and expires after 30 minutes. Once updated, sign in with the new password.
            </p>
        </div>
    );
}

export default function ResetPassword() {
    const { token } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!password || !confirm) {
            const msg = 'Please fill in both password fields.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }
        if (password !== confirm) {
            const msg = 'Passwords do not match.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }
        if (password.length < 8 || !/\d/.test(password)) {
            const msg = 'Password must be at least 8 characters and include a number.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            await apiPost(`/auth/reset-password/${token}`, { password });
            showToast('Password reset successfully. Please sign in.', { type: 'success', title: 'Password updated' });
            navigate('/login', { replace: true });
        } catch (err) {
            const msg = err.message || 'Unable to reset password. The link may be invalid or expired.';
            setError(msg);
            showToast(msg, { type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            headerRight={<Link to="/login" className={fs.link}><FiArrowLeft aria-hidden="true" /> Back to Sign In</Link>}
            visualPill="Account Recovery"
            headline="Back to work in seconds."
            subtext="Set a new password and get straight back to your workspace."
            visual={<SecureCard />}
        >
            <h1 className={fs.title}>Reset Password</h1>
            <p className={fs.subtitle}>Enter a new password for your account.</p>

            <Form onSubmit={handleSubmit} className={fs.form}>
                <Form.Group controlId="newPassword" className={fs.group}>
                    <Form.Label className={fs.label}>New Password</Form.Label>
                    <Form.Control type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} placeholder="Minimum 8 characters with a number" className={fs.field} required />
                </Form.Group>
                <Form.Group controlId="confirmPassword" className={fs.group}>
                    <Form.Label className={fs.label}>Confirm Password</Form.Label>
                    <Form.Control type="password" value={confirm} onChange={(e) => { setConfirm(e.target.value); setError(''); }} placeholder="Re-enter your new password" className={fs.field} required />
                </Form.Group>

                {error && <p className={fs.error}>{error}</p>}
                <button type="submit" className={fs.submit} disabled={submitting}>{submitting ? 'Resetting...' : 'Reset Password'}</button>
            </Form>

            <p className={fs.footerText}>
                Remembered your password? <Link to="/login" className={fs.link}>Sign In</Link>
            </p>
        </AuthLayout>
    );
}
