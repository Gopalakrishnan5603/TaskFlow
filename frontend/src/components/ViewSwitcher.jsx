import { memo } from 'react';
import { FiCalendar, FiColumns, FiList } from 'react-icons/fi';
import styles from './ViewSwitcher.module.css';

const views = [
    { key: 'list', label: 'List View', icon: FiList },
    { key: 'board', label: 'Board View', icon: FiColumns },
    { key: 'calendar', label: 'Calendar View', icon: FiCalendar },
];

function ViewSwitcher({ active, onChange }) {
    return (
        <nav className={styles.switcher}>
            {views.map(({ key, label, icon: Icon }) => (
                <button
                    key={key}
                    type="button"
                    className={`${styles.item} ${key === active ? styles.active : ''}`}
                    onClick={() => onChange?.(key)}
                    aria-pressed={key === active}
                >
                    <Icon aria-hidden="true" />
                    <span className={styles.label}>{label}</span>
                </button>
            ))}
        </nav>
    );
}

export default memo(ViewSwitcher);
