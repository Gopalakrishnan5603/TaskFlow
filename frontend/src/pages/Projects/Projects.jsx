import { Link } from 'react-router-dom';
import Badge, { statusVariant } from '../../components/Badge';
import { projects } from '../../data/mockData';
import { formatDate } from '../../utils/calender';
import styles from './Projects.module.css';

export default function Projects() {
    return (
        <>
            <header className={styles.header}>
                <div>
                    <h1>My Projects</h1>
                    <p>Organize your work into projects and track your progress.</p>
                </div>
                <button type="button" className={styles.addBtn}>+ Add New Project</button>
            </header>

            <section className={styles.grid}>
                {projects.map((p) => {
                    const pct = Math.round((p.completed / p.total) * 100);
                    return (
                        <article key={p.id} className={styles.card}>
                            <div className={styles.top}>
                                <span className={`${styles.icon} ${styles[p.tone]}`}>{p.icon}</span>
                                <div className={styles.titleBlock}>
                                    <h2>{p.name}</h2>
                                    <Badge variant={statusVariant[p.status]}>{p.status}</Badge>
                                </div>
                            </div>

                            <p className={styles.desc}>{p.description}</p>

                            <div className={styles.progressHead}>
                                <span>Progress</span>
                                <span>{p.completed} / {p.total} tasks ({pct}%)</span>
                            </div>
                            <div className={styles.track}>
                                <div className={`${styles.fill} ${styles[p.tone]}`} style={{ width: `${pct}%` }} />
                            </div>

                            <footer className={styles.footer}>
                                <span>Created {formatDate(p.created)}</span>
                                <Link to={`/projects/${p.id}`} className={styles.link}>View Details</Link>
                            </footer>
                        </article>
                    );
                })}
            </section>
        </>
    );
}