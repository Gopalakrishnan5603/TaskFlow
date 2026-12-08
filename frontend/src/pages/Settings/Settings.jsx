import { useEffect, useState } from 'react';
import { Tabs, Tab, Form } from 'react-bootstrap';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { apiPatch } from '../../utils/api';
import fs from '../../styles/forms.module.css';
import styles from './Settings.module.css';

export default function Settings() {
    const { user, updateProfile } = useAuth();
    const { showToast } = useToast();
    const [tab, setTab] = useState('profile');
    const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
    const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
    const [savingProfile, setSavingProfile] = useState(false);

    const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
    const [passwordMsg, setPasswordMsg] = useState({ type: '', text: '' });
    const [savingPassword, setSavingPassword] = useState(false);

    useEffect(() => {
        if (user) setProfile({ name: user.name || '', email: user.email || '' });
    }, [user]);

    const handleProfileChange = (e) => {
        setProfile((p) => ({ ...p, [e.target.name]: e.target.value }));
        setProfileMsg({ type: '', text: '' });
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileMsg({ type: '', text: '' });
        if (!profile.name.trim() || !profile.email.trim()) {
            const msg = 'Name and email are required.';
            setProfileMsg({ type: 'error', text: msg });
            showToast(msg, { type: 'error' });
            return;
        }
        setSavingProfile(true);
        try {
            await updateProfile(profile);
            const msg = 'Profile updated successfully.';
            setProfileMsg({ type: 'success', text: msg });
            showToast(msg, { type: 'success', title: 'Profile saved' });
        } catch (err) {
            const msg = err.message || 'Unable to update profile.';
            setProfileMsg({ type: 'error', text: msg });
            showToast(msg, { type: 'error' });
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordChange = (e) => {
        setPasswords((p) => ({ ...p, [e.target.name]: e.target.value }));
        setPasswordMsg({ type: '', text: '' });
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordMsg({ type: '', text: '' });
        if (!passwords.currentPassword || !passwords.newPassword) {
            const msg = 'Please enter both current and new password.';
            setPasswordMsg({ type: 'error', text: msg });
            showToast(msg, { type: 'error' });
            return;
        }
        if (passwords.newPassword.length < 8 || !/\d/.test(passwords.newPassword)) {
            const msg = 'New password must be at least 8 characters and include a number.';
            setPasswordMsg({ type: 'error', text: msg });
            showToast(msg, { type: 'error' });
            return;
        }
        setSavingPassword(true);
        try {
            await apiPatch('/auth/password', passwords);
            setPasswords({ currentPassword: '', newPassword: '' });
            const msg = 'Password updated successfully.';
            setPasswordMsg({ type: 'success', text: msg });
            showToast(msg, { type: 'success', title: 'Password updated' });
        } catch (err) {
            const msg = err.message || 'Unable to update password.';
            setPasswordMsg({ type: 'error', text: msg });
            showToast(msg, { type: 'error' });
        } finally {
            setSavingPassword(false);
        }
    };

    const initials = user?.initials || 'U';

    return (
        <>
            <header className={styles.header}>
                <h1>Settings</h1>
                <p>Manage your profile, account security, and workspace preferences.</p>
            </header>

            <div className={styles.tabsWrap}>
                <Tabs activeKey={tab} onSelect={(k) => setTab(k)}>
                    <Tab eventKey="profile" title="Profile">
                        <section className={styles.card}>
                            <div className={styles.photoRow}>
                                <div className={styles.photo}>{initials}</div>
                                <div>
                                    <h2>Profile Photo</h2>
                                    <p>JPG or PNG, max 2MB. Visible across your workspace.</p>
                                </div>
                            </div>

                            <Form className={styles.form} onSubmit={handleProfileSubmit}>
                                <div className={styles.grid2}>
                                    <Form.Group controlId="settingsName" className={fs.group}>
                                        <Form.Label className={fs.label}>Full Name</Form.Label>
                                        <Form.Control name="name" value={profile.name} onChange={handleProfileChange} className={fs.field} required />
                                    </Form.Group>
                                    <Form.Group controlId="settingsEmail" className={fs.group}>
                                        <Form.Label className={fs.label}>Email Address</Form.Label>
                                        <Form.Control type="email" name="email" value={profile.email} onChange={handleProfileChange} className={fs.field} required />
                                    </Form.Group>
                                </div>
                                {profileMsg.text && <p className={profileMsg.type === 'error' ? fs.error : fs.success}>{profileMsg.text}</p>}
                                <div className={styles.actions}>
                                    <button type="button" className={styles.ghost} onClick={() => { setProfile({ name: user?.name || '', email: user?.email || '' }); setProfileMsg({ type: '', text: '' }); }}>Cancel</button>
                                    <button type="submit" className={styles.primary} disabled={savingProfile}>{savingProfile ? 'Saving...' : 'Update Profile'}</button>
                                </div>
                            </Form>
                        </section>
                    </Tab>

                    <Tab eventKey="account" title="Account">
                        <section className={styles.card}>
                            <h2>Change Password</h2>
                            <p className={styles.muted}>Use at least 8 characters with one number.</p>
                            <Form className={styles.form} onSubmit={handlePasswordSubmit}>
                                <Form.Group controlId="currentPassword" className={fs.group}>
                                    <Form.Label className={fs.label}>Current Password</Form.Label>
                                    <Form.Control type="password" name="currentPassword" value={passwords.currentPassword} onChange={handlePasswordChange} className={fs.field} required />
                                </Form.Group>
                                <Form.Group controlId="newPassword" className={fs.group}>
                                    <Form.Label className={fs.label}>New Password</Form.Label>
                                    <Form.Control type="password" name="newPassword" value={passwords.newPassword} onChange={handlePasswordChange} className={fs.field} required />
                                </Form.Group>
                                {passwordMsg.text && <p className={passwordMsg.type === 'error' ? fs.error : fs.success}>{passwordMsg.text}</p>}
                                <div className={styles.actions}>
                                    <button type="submit" className={styles.primary} disabled={savingPassword}>{savingPassword ? 'Updating...' : 'Update Password'}</button>
                                </div>
                            </Form>
                        </section>
                    </Tab>

                    <Tab eventKey="preferences" title="Preferences">
                        <section className={styles.card}>
                            <h2>Workspace Preferences</h2>
                            <Form className={styles.form} onSubmit={(e) => e.preventDefault()}>
                                <Form.Group controlId="defaultView" className={fs.group}>
                                    <Form.Label className={fs.label}>Default Task View</Form.Label>
                                    <Form.Select className={`${fs.field} ${fs.select}`}>
                                        <option>List View</option>
                                        <option>Board View</option>
                                        <option>Calendar View</option>
                                    </Form.Select>
                                </Form.Group>
                                <Form.Check type="switch" id="deadlineAlerts" label="Smart deadline alerts" defaultChecked className={styles.switch} />
                            </Form>
                        </section>
                    </Tab>
                </Tabs>
            </div>
        </>
    );
}