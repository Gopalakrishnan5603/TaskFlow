import { memo } from 'react';
import { FiCheckCircle, FiCircle, FiClock } from 'react-icons/fi';
import styles from './Badge.module.css';

export const priorityVariant = { High: 'danger', Medium: 'warning', Low: 'success' };
export const statusVariant = { 'To Do': 'neutral', 'In Progress': 'info', Completed: 'success', Active: 'primary', 'Nearly Done': 'success', Ongoing: 'teal' };
export const statusIcon = { 'To Do': FiCircle, 'In Progress': FiClock, Completed: FiCheckCircle };

function Badge({ variant = 'neutral', children, className = '' }) {
    return <span className={`${styles.badge} ${styles[variant] || ''} ${className}`}>{children}</span>;
}

export default memo(Badge);