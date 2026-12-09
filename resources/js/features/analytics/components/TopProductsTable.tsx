import { Link, router } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { AdminProductThumb } from '@/components/admin/admin-product-thumb';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { TopProductStat } from '../types';

export function TopProductsTable({
    products,
    page = 1,
    pageSize = 5,
    total = products.length,
}: {
    products: TopProductStat[];
    page?: number;
    pageSize?: number;
    total?: number;
}) {
    const navigatePage = (nextPage: number, nextPageSize: number) => {
        router.get(
            adminRoutes.dashboard(),
            { page: nextPage, pageSize: nextPageSize },
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <Card className="flex h-full flex-col border-border shadow-none lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">Top Clicked Products</CardTitle>
                <Link href={adminRoutes.products()} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-8 text-xs font-medium')}>
                    View all
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Link>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                <th className="px-6">Product</th>
                                <th className="px-3">Status</th>
                                <th className="px-3">Link</th>
                                <th className="px-6 text-right">Clicks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id} className="h-14 border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                    <td className="px-6 py-2.5">
                                        <Link
                                            href={adminRoutes.productEdit(product.id)}
                                            className="flex items-center gap-3 font-medium text-foreground hover:text-primary"
                                        >
                                            <AdminProductThumb src={product.thumbnailUrl} alt={product.name} className="h-9 w-9" />
                                            <span className="max-w-[260px] truncate">{product.name}</span>
                                        </Link>
                                    </td>
                                    <td className="px-3">
                                        <Badge
                                            className={`rounded-full text-[11px] font-medium ${
                                                product.status === 'ACTIVE' ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-[#FEF3DC] text-[#8A5A00]'
                                            }`}
                                        >
                                            {product.status}
                                        </Badge>
                                    </td>
                                    <td className="px-3 text-xs text-muted-foreground">
                                        {product.amazonUrl ? (
                                            <Badge className="rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Amazon</Badge>
                                        ) : (
                                            <span className="text-xs text-muted-foreground">None</span>
                                        )}
                                    </td>
                                    <td className="px-6 text-right font-semibold tabular-nums">{product.clickCount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <AdminPagination
                    page={page}
                    pageSize={pageSize}
                    totalItems={total}
                    pageSizeOptions={[5, 10, 20, 50]}
                    onPageChange={(nextPage) => navigatePage(nextPage, pageSize)}
                    onPageSizeChange={(nextSize) => navigatePage(1, nextSize)}
                />
            </CardContent>
        </Card>
    );
}
