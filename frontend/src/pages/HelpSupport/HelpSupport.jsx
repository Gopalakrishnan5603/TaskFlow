import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FiArrowRight,
    FiBell,
    FiCheckSquare,
    FiChevronDown,
    FiFolder,
    FiLifeBuoy,
    FiMail,
    FiPlayCircle,
    FiSearch,
} from 'react-icons/fi';
import btn from '../../styles/buttons.module.css';
import styles from './HelpSupport.module.css';

const guides = [
    {
        icon: FiPlayCircle,
        tone: 'primary',
        title: 'Getting started',
        description: 'Learn the layout, find your way around the workspace, and see what is happening today.',
        to: '/overview',
        action: 'Go to Overview',
    },
    {
        icon: FiCheckSquare,
        tone: 'success',
        title: 'Tasks',
        description: 'Create, assign, and track tasks. Switch between list, board, and calendar views.',
        to: '/my-tasks',
        action: 'Go to My Tasks',
    },
    {
        icon: FiFolder,
        tone: 'warning',
        title: 'Projects & team',
        description: 'Organize work into projects, invite teammates, and keep deadlines on track.',
        to: '/projects',
        action: 'Go to Projects',
    },
    {
        icon: FiBell,
        tone: 'danger',
        title: 'Notifications',
        description: 'Stay on top of assignments, status changes, and project invitations.',
        to: '/notifications',
        action: 'Go to Notifications',
    },
];

const faqs = [
    {
        id: 'create-project',
        question: 'How do I create a project?',
        answer:
            'Open Projects from the sidebar and select Add New Project. Give the project a name, description, status, priority, and dates, then choose the teammates who should have access. The project owner and members can all view and work on its tasks.',
        tags: 'project create new add member owner',
    },
    {
        id: 'create-task',
        question: 'How do I add a task to a project?',
        answer:
            'Open the project from the Projects table using the eye icon, then select Add Task. Enter a title, pick an assignee from the project team, and set the priority, status, and due date. The task then appears in the project and in the assignee’s My Tasks views.',
        tags: 'task add create assign due date priority',
    },
    {
        id: 'who-can-edit',
        question: 'Who can edit or delete a task?',
        answer:
            'The project owner can manage every task in that project. A task’s creator can edit or delete the tasks they created. The assignee can update the task status, but cannot change other details unless they also own the project or created the task.',
        tags: 'permissions edit delete owner creator assignee',
    },
    {
        id: 'assignee-list',
        question: 'Why can’t I assign a task to someone?',
        answer:
            'Task assignees must already be a member of the project. If the person is missing from the assignee list, edit the project and add them to the team first. Once they are a member, they will appear in the picker.',
        tags: 'assignee member picker missing team invite',
    },
    {
        id: 'notifications',
        question: 'How do notifications work?',
        answer:
            'You receive a notification when a task is assigned to you, when the status of your task changes, and when you are added to a project. The bell in the top-right shows a dot when you have unread items. Open Notifications to read them, or mark one or all as read.',
        tags: 'notifications bell unread read assignment status invite',
    },
    {
        id: 'views',
        question: 'Can I change how my tasks are displayed?',
        answer:
            'Yes. In My Tasks, use the view switcher to move between List, Board, and Calendar without reloading the page. Filters and sorting in the list view help you narrow tasks by status, priority, or due date.',
        tags: 'view list board calendar filter sort',
    },
    {
        id: 'password',
        question: 'How do I reset my password?',
        answer:
            'Log out and choose Forgot password on the sign-in screen. Enter the email address linked to your account and follow the reset link. If you are already signed in, you can log out from the profile menu in the top-right.',
        tags: 'password reset forgot login account',
    },
];

export default function HelpSupport() {
    const [query, setQuery] = useState('');
    const [openId, setOpenId] = useState('create-project');

    const term = query.trim().toLowerCase();

    const visibleFaqs = useMemo(() => {
        if (!term) return faqs;
        return faqs.filter((faq) =>
            [faq.question, faq.answer, faq.tags]
                .filter(Boolean)
                .some((value) => value.toLowerCase().includes(term))
        );
    }, [term]);

    const toggleFaq = (id) => setOpenId((current) => (current === id ? '' : id));

    return (
        <>
            <header className={styles.header}>
                <h1>Help &amp; Support</h1>
                <p>Answers to common questions, quick guides, and a way to reach us when you need a hand.</p>
            </header>

            <section className={styles.searchCard}>
                <span className={styles.searchIcon}><FiSearch aria-hidden="true" /></span>
                <input
                    type="search"
                    className={styles.searchInput}
                    placeholder="Search help topics, e.g. “assign task” or “password”"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    aria-label="Search help topics"
                />
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHead}>
                    <h2>Quick guides</h2>
                    <p>Jump straight to the part of TaskFlow you need.</p>
                </div>

                <div className={styles.guideGrid}>
                    {guides.map(({ icon: Icon, tone, title, description, to, action }) => (
                        <Link key={title} to={to} className={styles.guideCard}>
                            <span className={`${styles.guideIcon} ${styles[tone]}`}>
                                <Icon aria-hidden="true" />
                            </span>
                            <h3>{title}</h3>
                            <p>{description}</p>
                            <span className={styles.guideLink}>{action} <FiArrowRight aria-hidden="true" /></span>
                        </Link>
                    ))}
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHead}>
                    <h2>Frequently asked questions</h2>
                    <p>Select a question to expand the answer.</p>
                </div>

                <div className={styles.faqCard}>
                    {visibleFaqs.map((faq) => {
                        const open = openId === faq.id;
                        return (
                            <div key={faq.id} className={styles.faqItem}>
                                <button
                                    type="button"
                                    className={styles.faqQuestion}
                                    onClick={() => toggleFaq(faq.id)}
                                    aria-expanded={open}
                                >
                                    <span>{faq.question}</span>
                                    <FiChevronDown
                                        aria-hidden="true"
                                        className={`${styles.chevron} ${open ? styles.chevronOpen : ''}`}
                                    />
                                </button>
                                {open && <p className={styles.faqAnswer}>{faq.answer}</p>}
                            </div>
                        );
                    })}

                    {visibleFaqs.length === 0 && (
                        <div className={styles.empty}>
                            <span className={styles.emptyIcon}><FiSearch aria-hidden="true" /></span>
                            <h3>No help topics found</h3>
                            <p>No articles match “{query.trim()}”. Try a different word or contact support below.</p>
                            <button type="button" className={`${btn.btn} ${btn.ghost}`} onClick={() => setQuery('')}>
                                Clear search
                            </button>
                        </div>
                    )}
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHead}>
                    <h2>Still need help?</h2>
                    <p>Our support team is happy to help with account or workspace issues.</p>
                </div>

                <div className={styles.supportCard}>
                    <span className={styles.supportIcon}><FiLifeBuoy aria-hidden="true" /></span>
                    <div className={styles.supportBody}>
                        <h3>Contact TaskFlow support</h3>
                        <p>
                            Send us a message with what you were trying to do and what happened. We usually reply
                            within one business day.
                        </p>
                        <a className={`${btn.btn} ${btn.primary} ${styles.mailBtn}`} href="mailto:support@taskflow.app">
                            <FiMail aria-hidden="true" /> Email support
                        </a>
                    </div>
                    <div className={styles.supportMeta}>
                        <span>Email</span>
                        <strong>support@taskflow.app</strong>
                        <span>Response time</span>
                        <strong>Within 1 business day</strong>
                    </div>
                </div>
            </section>
        </>
    );
}
