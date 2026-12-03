import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface AdminPaginationProps {
    page: number;
    pageSize: number;
    totalItems: number;
    pageSizeOptions?: number[];
    onPageChange: (nextPage: number) => void;
    onPageSizeChange: (nextPageSize: number) => void;
}

export function AdminPagination({
    page,
    pageSize,
    totalItems,
    pageSizeOptions = [10, 20, 50, 100],
    onPageChange,
    onPageSizeChange,
}: AdminPaginationProps) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const end = Math.min(totalItems, safePage * pageSize);

    return (
        <div className="flex flex-col gap-2.5 border-t border-border bg-white px-4 py-2.5 text-xs sm:flex-row sm:items-center sm:justify-between">
            <p className="tabular-nums text-muted-foreground">
                Showing <span className="font-medium text-foreground">{start}</span>–
                <span className="font-medium text-foreground">{end}</span> of <span className="font-medium text-foreground">{totalItems}</span>
            </p>

            <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1.5">
                    <span className="text-muted-foreground">Rows</span>
                    <Select value={String(pageSize)} onValueChange={(val) => val && onPageSizeChange(Number(val))}>
                        <SelectTrigger className="h-7 w-[68px] text-xs tabular-nums">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {pageSizeOptions.map((size) => (
                                <SelectItem key={size} value={String(size)} className="text-xs tabular-nums">
                                    {size}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <span className="tabular-nums text-muted-foreground">
                    Page <span className="font-medium text-foreground">{safePage}</span> of{' '}
                    <span className="font-medium text-foreground">{totalPages}</span>
                </span>

                <div className="flex items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage <= 1}
                        onClick={() => onPageChange(safePage - 1)}
                        aria-label="Previous page"
                        className="h-7 px-2 text-xs"
                    >
                        <ChevronLeft className="h-3.5 w-3.5" />
                        Prev
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={safePage >= totalPages}
                        onClick={() => onPageChange(safePage + 1)}
                        aria-label="Next page"
                        className="h-7 px-2 text-xs"
                    >
                        Next
                        <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
