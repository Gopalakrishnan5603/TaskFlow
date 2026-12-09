import { useCallback, useMemo, useState } from 'react';

// Client-side pagination helper. The current page is clamped when the list shrinks,
// so filtering never leaves the table on an empty page.
export function usePagination(items, pageSize = 10) {
    const [page, setPage] = useState(1);

    const total = items.length;
    const pageCount = Math.max(1, Math.ceil(total / pageSize));
    const currentPage = Math.min(page, pageCount);
    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = Math.min(startIndex + pageSize, total);

    const pageItems = useMemo(
        () => items.slice(startIndex, endIndex),
        [items, startIndex, endIndex]
    );

    const reset = useCallback(() => setPage(1), []);

    return {
        page: currentPage,
        pageCount,
        total,
        pageSize,
        pageItems,
        setPage,
        reset,
    };
}
