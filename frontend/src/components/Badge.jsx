import styles from './Badge.module.css';

export const priorityVariant = { High: 'danger', Medium: 'warning', Low: 'success' };
export const statusVariant = { 'To Do': 'neutral', 'In Progress': 'info', Completed: 'success', Active: 'primary', 'Nearly Done': 'success', Ongoing: 'teal' };
export const statusIcon = { 'To Do': '○', 'In Progress': '◷', Completed: '✓' };

export default function Badge({ variant = 'neutral', children, className = '' }) {
    return <span className={`${styles.badge} ${styles[variant] || ''} ${className}`}>{children}</span>;
}