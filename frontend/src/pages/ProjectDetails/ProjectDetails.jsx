import { Link, useParams } from 'react-router-dom';
import { ProgressBar } from 'react-bootstrap';
import Badge, { priorityVariant, statusVariant, statusIcon } from '../../components/Badge';
import { projects, tasks } from '../../data/mockData';
import { formatDate } from '../../utils/calender';
import styles from './ProjectDetails.module.css';

export default function ProjectDetails() {
    const { id } = useParams();
    const project = projects.find((p) => String(p.id) === id) ?? projects[0];
    const projectTasks = tasks.filter((t) => t.project === project.name);
    const pending = project.total - project.completed;
    const pct = Math.round((project.completed / project.total) * 100);

    return (
        <>
            <nav className={styles.crumbs}>
                <Link to="/projects">Projects</Link>
                <span>›</span>
                <strong>{project.name}</strong>
            </nav>

            <section className={styles.hero}>
                <div className={styles.heroTop}>
                    <div className={styles.heroInfo}>
                        <span className={`${styles.icon} ${styles[project.tone]}`}>{project.icon}</span>
                        <div>
                            <div className={styles.nameRow}>
                                <h1>{project.name}</h1>
                                <Badge variant={statusVariant[project.status]}>{project.status}</Badge>
                            </div>
                            <p>{project.description}</p>
                        </div>
                    </div>
                    <div className={styles.heroActions}>
                        <button type="button" className={styles.secondary}>✎ Edit Project</button>
                        <button type="button" className={styles.primary}>+ Add Task</button>
                    </div>
                </div>

                <div className={styles.stats}>
                    <div className={styles.stat}>
                        <span>Total Tasks</span>
                        <strong>{project.total}</strong>
                    </div>
                    <div className={styles.stat}>
                        <span>Completed Tasks</span>
                        <strong className={styles.statDone}>{project.completed}</strong>
                    </div>
                    <div className={styles.stat}>
                        <span>Pending Tasks</span>
                        <strong className={styles.statPending}>{pending}</strong>
                    </div>
                </div>

                <div className={styles.progressHead}>
                    <span>Overall Project Progress</span>
                    <span>{pct}%</span>
                </div>
                <ProgressBar now={pct} className={styles.bar} />
            </section>

            <section className={styles.card}>
                <div className={styles.cardHead}>
                    <h2>Project Tasks</h2>
                    <span>{projectTasks.length} shown</span>
                </div>
                <ul className={styles.list}>
                    {projectTasks.map((t) => (
                        <li key={t.id} className={styles.row}>
                            <div className={styles.rowMain}>
                                <span className={`${styles.statusIcon} ${styles[statusVariant[t.status]]}`}>{statusIcon[t.status]}</span>
                                <div className={styles.rowText}>
                                    <strong>{t.title}</strong>
                                    <small>{t.status === 'Completed' ? 'Completed' : 'Due'} {formatDate(t.due)}</small>
                                </div>
                            </div>
                            <div className={styles.rowBadges}>
                                <Badge variant={priorityVariant[t.priority]}>{t.priority}</Badge>
                                <Badge variant={statusVariant[t.status]}>{t.status}</Badge>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>
        </>
    );
}