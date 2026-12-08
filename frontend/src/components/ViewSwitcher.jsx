import styles from './ViewSwitcher.module.css';

const views = [
    { key: 'list', label: 'List View', href: '/my-tasks', icon: '≡' },
    { key: 'board', label: 'Board View', href: '/my-tasks/board', icon: '▥' },
    { key: 'calendar', label: 'Calendar View', href: '/my-tasks/calendar', icon: '▦' },
];

export default function ViewSwitcher({ active }) {
    return (
        <nav className={styles.switcher}>
            {views.map((v) => (
                <a key={v.key} href={v.href} className={`${styles.item} ${v.key === active ? styles.active : ''}`}>
                    <span>{v.icon}</span>
                    <span className={styles.label}>{v.label}</span>
                </a>
            ))}
        </nav>
    );
}