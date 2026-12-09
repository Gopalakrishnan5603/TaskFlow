import { Link } from 'react-router-dom';
import { FiCheck } from 'react-icons/fi';
import styles from './AuthLayout.module.css';

export default function AuthLayout({ headerRight, visualPill, headline, subtext, visual, children }) {
    return (
        <div className={styles.page}>
            <section className={styles.formSide}>
                <header className={styles.header}>
                    <Link to="/login" className={styles.brand}><span className={styles.logo}><FiCheck aria-hidden="true" /></span>TaskFlow</Link>
                    {headerRight && <div className={styles.headerRight}>{headerRight}</div>}
                </header>
                <div className={styles.formBox}>{children}</div>
                <footer className={styles.footer}>
                    <span>© 2026 TaskFlow Inc.</span>
                    <span>Plan Smarter. Work Better. Get Things Done.</span>
                </footer>
            </section>

            <aside className={styles.visualSide}>
                <span className={styles.pill}>{visualPill}</span>
                <div className={styles.visualCard}>{visual}</div>
                <div className={styles.copy}>
                    <h2>{headline}</h2>
                    <p>{subtext}</p>
                </div>
            </aside>
        </div>
    );
}