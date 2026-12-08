export const currentUser = { name: 'Alex Rivera', email: 'alex@taskflow.io', initials: 'AR' };

export const projects = [
    { id: 1, name: 'Website Redesign', description: 'Marketing site refresh, typography system upgrade, and CMS migration for the Q4 product launch.', status: 'Active', tone: 'primary', icon: '▣', total: 20, completed: 14, created: '2026-11-12' },
    { id: 2, name: 'Mobile App Development', description: 'iOS & Android companion app with offline task sync and push alerts.', status: 'Active', tone: 'info', icon: '▯', total: 12, completed: 6, created: '2026-11-18' },
    { id: 3, name: 'Marketing Campaign', description: 'Q4 product launch assets, email sequences, and social calendar.', status: 'Active', tone: 'warning', icon: '◆', total: 10, completed: 8, created: '2026-11-24' },
    { id: 4, name: 'Portfolio Website', description: 'Personal design case studies, interactive prototypes, and bio page.', status: 'Nearly Done', tone: 'success', icon: '◉', total: 12, completed: 11, created: '2026-10-29' },
    { id: 5, name: 'Personal Development', description: 'Weekly reading goals, TypeScript workshops, and system design notes.', status: 'Ongoing', tone: 'teal', icon: '✎', total: 8, completed: 3, created: '2026-12-01' },
];

export const tasks = [
    { id: 1, title: 'Submit app store screenshots', description: 'Export updated 6.7-inch and tablet frames for iOS review.', project: 'Mobile App Development', priority: 'High', status: 'To Do', due: '2026-12-07' },
    { id: 2, title: 'Audit hero typography & responsive grid', description: 'Verify heading scale across 1440px, 768px and 375px viewports.', project: 'Website Redesign', priority: 'High', status: 'In Progress', due: '2026-12-08' },
    { id: 3, title: 'Implement push notification deep links', description: 'Route task reminder taps directly to task detail drawer.', project: 'Mobile App Development', priority: 'Medium', status: 'To Do', due: '2026-12-10' },
    { id: 4, title: 'Complete TypeScript generics module', description: 'Finish exercises 4–6 and document utility type patterns.', project: 'Personal Development', priority: 'Low', status: 'To Do', due: '2026-12-14' },
    { id: 5, title: 'Publish case study for fintech client', description: 'Add before/after conversion metrics and responsive mockups.', project: 'Portfolio Website', priority: 'High', status: 'In Progress', due: '2026-12-11' },
    { id: 6, title: 'Approve Q4 social launch creative', description: 'Signed off on final banner variants and copy deck.', project: 'Marketing Campaign', priority: 'Low', status: 'Completed', due: '2026-12-05' },
    { id: 7, title: 'Configure staging CDN cache rules', description: 'Verified stale-while-revalidate headers on static assets.', project: 'Website Redesign', priority: 'Medium', status: 'Completed', due: '2026-12-03' },
    { id: 8, title: 'Migrate pricing comparison table to CMS', description: 'Move the pricing grid into the CMS with localized copy.', project: 'Website Redesign', priority: 'Medium', status: 'To Do', due: '2026-12-13' },
    { id: 9, title: 'Schedule newsletter blast for Q4', description: 'Queue the Q4 newsletter for launch week.', project: 'Marketing Campaign', priority: 'Medium', status: 'To Do', due: '2026-12-10' },
    { id: 10, title: 'Review analytics tracking events', description: 'Confirm checkout and signup events fire on staging.', project: 'Website Redesign', priority: 'High', status: 'To Do', due: '2026-12-05' },
    { id: 11, title: 'Q4 metrics review', description: 'Compile conversion and retention numbers for the review.', project: 'Marketing Campaign', priority: 'Low', status: 'In Progress', due: '2026-12-17' },
];

export const notifications = [
    { id: 1, type: 'deadline', title: 'Task deadline approaching:', message: '"Submit app store screenshots" is due tomorrow at 5:00 PM.', meta: 'Mobile App Development · 15 minutes ago', unread: true },
    { id: 2, type: 'overdue', title: 'Overdue task reminder:', message: '"Review analytics tracking events" passed its due date.', meta: 'Website Redesign · 2 hours ago', unread: true },
    { id: 3, type: 'completed', title: 'Task marked as completed:', message: '"Approve Q4 social launch creative" was completed.', meta: 'Marketing Campaign · Yesterday at 4:15 PM', unread: false },
    { id: 4, type: 'project', title: 'New project created:', message: '"Personal Development" was added to your workspace.', meta: 'Dec 1, 2026 at 9:30 AM', unread: false },
];