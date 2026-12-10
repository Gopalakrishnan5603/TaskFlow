import { createContext, memo, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
    FiBell,
    FiCalendar,
    FiCheck,
    FiCheckCircle,
    FiCheckSquare,
    FiChevronDown,
    FiFolder,
    FiGrid,
    FiHelpCircle,
    FiLogOut,
    FiMenu,
    FiSettings,
    FiUser,
    FiZap,
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
import { NotificationsProvider, useNotifications } from '../context/NotificationsContext';
import { ProjectsProvider, useProjects } from '../context/ProjectsContext';
import { TasksProvider } from '../context/TasksContext';
import styles from './AppLayout.module.css';

// Lets pages keep their <AppLayout> wrapper: when nested inside the layout, it just renders children.
const InsideLayout = createContext(false);

const mainMenu = [
    { to: '/overview', label: 'Overview', icon: FiGrid },
    { to: '/my-tasks', label: 'My Tasks', icon: FiCheckSquare },
    { to: '/projects', label: 'Projects', icon: FiFolder },
    { to: '/calendar', label: 'Calendar', icon: FiCalendar },
];

const workspaceMenu = [
    { to: '/projects', label: 'Active Projects', icon: FiZap },
    { to: '/projects/completed', label: 'Completed Projects', icon: FiCheckCircle },
];

// Header title per route prefix
const titles = [
    ['/overview', 'Overview'],
    ['/my-tasks', 'My Tasks'],
    ['/tasks', 'My Tasks'],
    ['/projects', 'Projects'],
    ['/calendar', 'Calendar'],
    ['/notifications', 'Notifications'],
    ['/settings', 'Settings'],
    ['/help', 'Help & Support'],
];

const navClass = ({ isActive }) => `${styles.navItem} ${isActive ? styles.active : ''}`;

function Shell() {
    const { projects } = useProjects();
    const { unreadCount } = useNotifications();
    const [menuOpen, setMenuOpen] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const profileRef = useRef(null);
    const { pathname } = useLocation();
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const title = useMemo(() => titles.find(([path]) => pathname.startsWith(path))?.[1] ?? '', [pathname]);

    const displayName = user?.name || 'User';
    const displayEmail = user?.email || '';
    const initials = user?.initials || (displayName.slice(0, 1).toUpperCase() || 'U');

    const workspaceCounts = useMemo(() => {
        const completedCount = projects.filter((project) => project.status === 'Completed').length;
        const activeCount = projects.length - completedCount;
        return {
            '/projects': activeCount,
            '/projects/completed': completedCount,
        };
    }, [projects]);

    // Close the header profile dropdown when clicking outside it.
    useEffect(() => {
        if (!profileOpen) return undefined;
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setProfileOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [profileOpen]);

    const closeMenu = useCallback(() => setMenuOpen(false), []);
    const toggleMenu = useCallback(() => setMenuOpen((o) => !o), []);
    const toggleProfile = useCallback(() => setProfileOpen((o) => !o), []);
    const closeProfile = useCallback(() => setProfileOpen(false), []);
    const handleLogoutClick = useCallback(() => {
        setProfileOpen(false);
        setShowLogoutConfirm(true);
    }, []);

    const handleLogoutConfirm = useCallback(() => {
        setShowLogoutConfirm(false);
        logout();
        navigate('/login', { replace: true });
    }, [logout, navigate]);

    const handleLogoutCancel = useCallback(() => {
        setShowLogoutConfirm(false);
    }, []);

    return (
        <div className={styles.shell}>
            <aside className={`${styles.sidebar} ${menuOpen ? styles.open : ''}`}>
                <NavLink to="/overview" className={styles.brand}>
                    <span className={styles.logo}><FiCheck aria-hidden="true" /></span>TaskFlow
                </NavLink>

                <button type="button" className={styles.workspace}>
                    <span className={styles.wsAvatar}>{initials.slice(0, 1)}</span>
                    <span className={styles.wsName}>{displayName.split(' ')[0]}'s Workspace</span>
                    <span className={styles.chev}><FiChevronDown aria-hidden="true" /></span>
                </button>

                <nav className={styles.nav} onClick={closeMenu}>
                    <p className={styles.sectionLabel}>Main Menu</p>
                    {mainMenu.map(({ to, label, icon: Icon }) => (
                        <NavLink key={label} to={to} className={navClass}>
                            <span className={styles.icon}><Icon aria-hidden="true" /></span>{label}
                        </NavLink>
                    ))}

                    <p className={styles.sectionLabel}>Workspace</p>
                    {workspaceMenu.map(({ to, label, icon: Icon }) => (
                        <NavLink key={label} to={to} className={navClass} end={to === '/projects'}>
                            <span className={styles.icon}><Icon aria-hidden="true" /></span>{label}
                            <span className={styles.count}>{workspaceCounts[to] ?? 0}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className={styles.footer}>
                    <NavLink to="/settings" className={navClass}>
                        <span className={styles.icon}><FiSettings aria-hidden="true" /></span>Settings
                    </NavLink>
                    <NavLink to="/help" className={navClass}>
                        <span className={styles.icon}><FiHelpCircle aria-hidden="true" /></span>Help &amp; Support
                    </NavLink>
                    
                </div>
            </aside>

            {menuOpen && <div className={styles.overlay} onClick={closeMenu} />}

            <header className={styles.topbar}>
                <div className={styles.topLeft}>
                    <button type="button" className={styles.menuBtn} onClick={toggleMenu} aria-label="Toggle menu"><FiMenu aria-hidden="true" /></button>
                    <div className={styles.title}>{title}</div>
                </div>
                <div className={styles.topRight}>
                    <NavLink
                        to="/notifications"
                        className={styles.bell}
                        aria-label={unreadCount ? `Notifications (${unreadCount} unread)` : 'Notifications'}
                    >
                        <FiBell aria-hidden="true" />
                        {unreadCount > 0 && <span className={styles.dot} />}
                    </NavLink>
                    <div className={styles.profileMenuWrap} ref={profileRef}>
                        <button
                            type="button"
                            className={styles.avatarSm}
                            title={displayName}
                            aria-label="Open profile menu"
                            aria-haspopup="menu"
                            aria-expanded={profileOpen}
                            onClick={toggleProfile}
                        >
                            {initials}
                        </button>
                        {profileOpen && (
                            <div className={styles.profileDropdown} role="menu" aria-label="Profile menu">
                                <div className={styles.profileDropdownHeader}>
                                    <div className={styles.profileDropdownAvatar}>{initials}</div>
                                    <div className={styles.profileDropdownInfo}>
                                        <strong>{displayName}</strong>
                                        <span>{displayEmail}</span>
                                    </div>
                                </div>
                                <div className={styles.profileDropdownDivider} />
                                <NavLink
                                    to="/settings"
                                    className={styles.profileDropdownItem}
                                    role="menuitem"
                                    onClick={closeProfile}
                                >
                                    <span className={styles.profileDropdownIcon}><FiUser aria-hidden="true" /></span>
                                    <span>Profile</span>
                                </NavLink>
                                <button
                                    type="button"
                                    className={`${styles.profileDropdownItem} ${styles.profileDropdownLogout}`}
                                    role="menuitem"
                                    onClick={handleLogoutClick}
                                >
                                    <span className={styles.profileDropdownIcon}><FiLogOut aria-hidden="true" /></span>
                                    <span>Logout</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <main className={styles.main}>
                <div className={styles.content}>
                    <Outlet />
                </div>
            </main>

            {showLogoutConfirm && (
                <div className={styles.modalOverlay} role="dialog" aria-modal="true" aria-labelledby="logout-dialog-title" onClick={handleLogoutCancel}>
                    <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
                        <h2 id="logout-dialog-title" className={styles.modalTitle}>Log out</h2>
                        <p className={styles.modalMessage}>Are you sure u want to logout?</p>
                        <div className={styles.modalActions}>
                            <button type="button" className={styles.modalBtnSecondary} onClick={handleLogoutCancel}>No</button>
                            <button type="button" className={styles.modalBtnPrimary} onClick={handleLogoutConfirm}>Yes</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function AppLayout({ children }) {
    const inside = useContext(InsideLayout);
    if (inside) return children ?? null;
    return (
        <InsideLayout.Provider value={true}>
            <ProjectsProvider>
                <TasksProvider>
                    <NotificationsProvider>
                        <Shell />
                    </NotificationsProvider>
                </TasksProvider>
            </ProjectsProvider>
        </InsideLayout.Provider>
    );
}

export default memo(AppLayout);