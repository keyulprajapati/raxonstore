import { Link } from '@inertiajs/react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatShortDateTime } from '@/lib/formatters';
import { adminRoutes } from '@/lib/routes';
import { useAnalyticsPagination } from '../hooks/useAnalyticsPagination';
import type { ClickRow } from '../types';

interface ClickEventsTableProps {
    clicks: ClickRow[];
    page: number;
    pageSize: number;
    total: number;
}

export function ClickEventsTable({ clicks, page, pageSize, total }: ClickEventsTableProps) {
    const { onPageChange, onPageSizeChange } = useAnalyticsPagination(pageSize);

    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Recent Marketplace Click Events</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                {total === 0 ? (
                    <div className="p-8 text-center text-xs text-muted-foreground">
                        No outbound clicks recorded yet. Click &ldquo;Buy on Amazon&rdquo; or &ldquo;Buy on Flipkart&rdquo; on the storefront to
                        log redirect events.
                    </div>
                ) : (
                    <div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[480px] text-sm">
                                <thead>
                                    <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                        <th className="px-4">Product</th>
                                        <th className="px-3">Platform</th>
                                        <th className="px-4 text-right">Timestamp</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {clicks.map((click) => (
                                        <tr key={click.id} className="h-12 border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                            <td className="px-4 py-2.5">
                                                <Link href={adminRoutes.productEdit(click.product.id)} className="font-medium hover:text-primary">
                                                    {click.product.name}
                                                </Link>
                                            </td>
                                            <td className="px-3">
                                                <Badge
                                                    className={`rounded-full text-xs ${
                                                        click.platform === 'AMAZON'
                                                            ? 'bg-[#E8F5EE] text-[#157A4A]'
                                                            : 'bg-[#E6F0FE] text-[#1D4ED8]'
                                                    }`}
                                                >
                                                    {click.platform}
                                                </Badge>
                                            </td>
                                            <td className="px-4 text-right text-xs tabular-nums text-muted-foreground">
                                                {formatShortDateTime(click.createdAt)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <AdminPagination
                            page={page}
                            pageSize={pageSize}
                            totalItems={total}
                            pageSizeOptions={[10, 20, 50, 100]}
                            onPageChange={onPageChange}
                            onPageSizeChange={onPageSizeChange}
                        />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
