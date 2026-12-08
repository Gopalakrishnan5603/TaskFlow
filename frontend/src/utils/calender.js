// Mock "today" matching the screens (Dec 6, 2026). Use new Date() in production.
export const TODAY = new Date(2026, 11, 6);

export const toISO = (date) => {
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${date.getFullYear()}-${m}-${d}`;
};

export const formatDate = (iso) =>
    new Date(`${iso}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

// API timestamps are full ISO strings; reuse formatDate with just the date part.
export const formatApiDate = (value) => {
    if (!value) return '';
    return formatDate(String(value).slice(0, 10));
};

export const monthLabel = (date) =>
    date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

// Returns 7-column cells (Sunday-first) for a month, including days from neighbouring months.
export function buildMonthGrid(year, month) {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = firstDay; i > 0; i--) cells.push({ date: new Date(year, month, 1 - i), inMonth: false });
    for (let d = 1; d <= daysInMonth; d++) cells.push({ date: new Date(year, month, d), inMonth: true });
    let next = 1;
    while (cells.length % 7 !== 0) cells.push({ date: new Date(year, month + 1, next++), inMonth: false });
    return cells;
}