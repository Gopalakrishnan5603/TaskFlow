import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiCheckCircle,
  FiInfo,
  FiX,
} from 'react-icons/fi';
import styles from './Toast.module.css';

const ToastContext = createContext(null);

const DEFAULT_TITLES = {
  success: 'Success',
  error: 'Error',
  info: 'Info',
  warning: 'Warning',
};

const ICONS = {
  success: FiCheckCircle,
  error: FiAlertCircle,
  info: FiInfo,
  warning: FiAlertTriangle,
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, options = {}) => {
    const id = Date.now() + Math.random();
    const type = options.type || 'success';
    const toast = {
      id,
      type,
      title: options.title || DEFAULT_TITLES[type] || 'Notice',
      message,
      duration: options.duration ?? 3200,
    };
    setToasts((prev) => [...prev, toast]);
    window.setTimeout(() => removeToast(id), toast.duration);
    return id;
  }, [removeToast]);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className={styles.stack} aria-live="polite" aria-atomic="true">
        {toasts.map((t) => {
          const Icon = ICONS[t.type] || ICONS.info;
          return (
            <div key={t.id} className={`${styles.toast} ${styles[t.type] || styles.info}`} role={t.type === 'error' ? 'alert' : 'status'}>
              <div className={styles.iconWrap} aria-hidden="true"><Icon /></div>
              <div className={styles.body}>
                <p className={styles.title}>{t.title}</p>
                <p className={styles.message}>{t.message}</p>
              </div>
              <button type="button" className={styles.close} onClick={() => removeToast(t.id)} aria-label="Dismiss notification"><FiX aria-hidden="true" /></button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
