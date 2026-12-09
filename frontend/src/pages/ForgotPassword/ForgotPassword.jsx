import { useState } from 'react';
import { Form } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiKey, FiMail } from 'react-icons/fi';
import AuthLayout from '../../layouts/AuthLayout';
import { apiPost } from '../../utils/api';
import { useToast } from '../../context/ToastContext';
import fs from '../../styles/forms.module.css';
import styles from './ForgotPassword.module.css';

function RecoveryCard() {
    return (
        <div>
            <div className={styles.cardHeader}>
                <div className={styles.cardIcon}><FiKey aria-hidden="true" /></div>
                <div className={styles.cardTitle}>
                    <strong>Fast, secure password reset</strong>
                    <span>Single-use recovery link expires in 30 minutes</span>
                </div>
            </div>
            <div className={styles.infoBox}>
                <span className={styles.infoLabel}>Your workspace stays intact</span>
                <p className={styles.infoText}>All projects, tasks, and upcoming deadlines remain synced while you update your credentials.</p>
            </div>
        </div>
    );
}

export default function ForgotPassword() {
    const [email, setEmail] = useState('');
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [devToken, setDevToken] = useState('');
    const { showToast } = useToast();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setDevToken('');

        if (!email.trim()) {
            const msg = 'Please enter your email address.';
            setError(msg);
            showToast(msg, { type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            const res = await apiPost('/auth/forgot-password', { email });
            setSent(true);
            if (res?.data?.resetToken) setDevToken(res.data.resetToken);
            showToast('If an account exists, a reset link was generated.', { type: 'success', title: 'Reset link ready' });
        } catch (err) {
            const msg = err.message || 'Unable to send reset link. Please try again.';
            setError(msg);
            showToast(msg, { type: 'error' });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthLayout
            headerRight={<Link to="/login" className={styles.back}><FiArrowLeft aria-hidden="true" /> Back to Sign In</Link>}
            visualPill="Account Recovery"
            headline="Back to work in seconds."
            subtext="Need additional help? Reach our support team anytime from your workspace Help & Support menu."
            visual={<RecoveryCard />}
        >
            <h1 className={fs.title}>Forgot Your Password?</h1>
            <p className={fs.subtitle}>Enter your registered email address and we'll help you reset your password.</p>

            <Form onSubmit={handleSubmit} className={fs.form}>
                <Form.Group controlId="resetEmail" className={fs.group}>
                    <Form.Label className={fs.label}>Email Address</Form.Label>
                    <div className={fs.inputWrap}>
                        <span className={fs.icon}><FiMail aria-hidden="true" /></span>
                        <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${fs.field} ${fs.hasIcon}`} required />
                    </div>
                </Form.Group>

                {sent && <p className={fs.success}>If an account exists for {email}, a reset link is on its way.</p>}
                {error && <p className={fs.error}>{error}</p>}
                {devToken && (
                    <p className={fs.success}>
                        Dev reset link:{' '}
                        <Link to={`/reset-password/${devToken}`} className={fs.link} style={{ wordBreak: 'break-all' }}>
                            Open reset password page
                        </Link>
                    </p>
                )}
                <button type="submit" className={fs.submit} disabled={submitting}>{submitting ? 'Sending...' : 'Send Reset Link'}</button>
            </Form>

            <p className={fs.footerText}>
                Remembered your password? <Link to="/login" className={fs.link}>Sign In</Link>
            </p>
        </AuthLayout>
    );
}