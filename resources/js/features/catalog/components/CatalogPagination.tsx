import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CatalogPaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    pageSize: number;
    onPageChange: (page: number) => void;
}

function buildPageNumbers(current: number, total: number): Array<number | 'ellipsis'> {
    if (total <= 7) {
        return Array.from({ length: total }, (_, idx) => idx + 1);
    }

    const pages: Array<number | 'ellipsis'> = [1];
    const left = Math.max(2, current - 1);
    const right = Math.min(total - 1, current + 1);

    if (left > 2) pages.push('ellipsis');
    for (let p = left; p <= right; p += 1) {
        pages.push(p);
    }
    if (right < total - 1) pages.push('ellipsis');
    pages.push(total);

    return pages;
}

export function CatalogPagination({ currentPage, totalPages, totalItems, pageSize, onPageChange }: CatalogPaginationProps) {
    if (totalPages <= 1 || totalItems === 0) return null;

    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(totalItems, currentPage * pageSize);
    const items = buildPageNumbers(currentPage, totalPages);

    return (
        <nav
            aria-label="Products pagination"
            className="border-line bg-card-soft flex flex-col items-center justify-between gap-3 rounded-[var(--radius-card)] border px-4 py-3 sm:flex-row"
        >
            <p className="text-muted text-xs tabular-nums">
                Showing <span className="text-forest font-semibold">{start}</span>–
                <span className="text-forest font-semibold">{end}</span> of{' '}
                <span className="text-forest font-semibold">{totalItems}</span> products
            </p>

            <div className="flex flex-wrap items-center justify-center gap-1.5">
                <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                    aria-label="Previous page"
                    className="border-line text-forest hover:bg-accent inline-flex h-8 items-center gap-1 rounded-lg border bg-white px-2.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-45"
                >
                    <ChevronLeft className="size-3.5" aria-hidden="true" />
                    <span>Prev</span>
                </button>

                {items.map((item, idx) =>
                    item === 'ellipsis' ? (
                        <span key={`ellipsis-${idx}`} className="text-muted px-1.5 text-xs select-none" aria-hidden="true">
                            …
                        </span>
                    ) : (
                        <button
                            key={item}
                            type="button"
                            onClick={() => onPageChange(item)}
                            aria-current={item === currentPage ? 'page' : undefined}
                            className={`inline-flex size-8 items-center justify-center rounded-lg border text-xs font-semibold tabular-nums transition-colors ${
                                item === currentPage
                                    ? 'border-forest bg-forest text-white shadow-xs'
                                    : 'border-line text-charcoal hover:border-forest/40 hover:bg-accent hover:text-forest bg-white'
                            }`}
                        >
                            {item}
                        </button>
                    ),
                )}

                <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                    aria-label="Next page"
                    className="border-line text-forest hover:bg-accent inline-flex h-8 items-center gap-1 rounded-lg border bg-white px-2.5 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-45"
                >
                    <span>Next</span>
                    <ChevronRight className="size-3.5" aria-hidden="true" />
                </button>
            </div>
        </nav>
    );
}
