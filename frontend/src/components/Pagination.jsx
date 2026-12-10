import { memo, useMemo } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import styles from './Pagination.module.css';

// Returns the page numbers to show, collapsing long ranges with ellipses.
const buildPages = (page, pageCount) => {
    if (pageCount <= 7) {
        return Array.from({ length: pageCount }, (_, index) => index + 1);
    }

    const pages = [1];
    const start = Math.max(2, page - 1);
    const end = Math.min(pageCount - 1, page + 1);

    if (start > 2) pages.push('start-ellipsis');
    for (let number = start; number <= end; number += 1) pages.push(number);
    if (end < pageCount - 1) pages.push('end-ellipsis');
    pages.push(pageCount);

    return pages;
};

function Pagination({
    page,
    pageCount,
    total,
    pageSize,
    onPageChange,
    itemLabel = 'items',
}) {
    const pages = useMemo(() => buildPages(page, pageCount), [page, pageCount]);

    if (pageCount <= 1) return null;

    const first = (page - 1) * pageSize + 1;
    const last = Math.min(page * pageSize, total);

    return (
        <nav className={styles.wrap} aria-label={`${itemLabel} pagination`}>
            <span className={styles.info}>
                Showing {first}-{last} of {total} {itemLabel}
            </span>
            <div className={styles.controls}>
                <button
                    type="button"
                    className={styles.pageBtn}
                    onClick={() => onPageChange(page - 1)}
                    disabled={page <= 1}
                    aria-label="Previous page"
                >
                    <FiChevronLeft aria-hidden="true" />
                </button>
                {pages.map((entry) =>
                    typeof entry === 'number' ? (
                        <button
                            key={entry}
                            type="button"
                            className={`${styles.pageBtn} ${entry === page ? styles.active : ''}`}
                            onClick={() => onPageChange(entry)}
                            aria-label={`Page ${entry}`}
                            aria-current={entry === page ? 'page' : undefined}
                        >
                            {entry}
                        </button>
                    ) : (
                        <span key={entry} className={styles.ellipsis} aria-hidden="true">
                            ...
                        </span>
                    )
                )}
                <button
                    type="button"
                    className={styles.pageBtn}
                    onClick={() => onPageChange(page + 1)}
                    disabled={page >= pageCount}
                    aria-label="Next page"
                >
                    <FiChevronRight aria-hidden="true" />
                </button>
            </div>
        </nav>
    );
}

export default memo(Pagination);
