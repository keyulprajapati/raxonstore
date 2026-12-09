import { Link } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { AdminProductThumb } from '@/components/admin/admin-product-thumb';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { CategoryRow } from '../types';

interface CategoryTableCardProps {
    categories: CategoryRow[];
    totalCount: number;
    page: number;
    pageSize: number;
    canManage: boolean;
    deletingId: string | null;
    onDelete: (id: string) => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
}

export function CategoryTableCard({
    categories,
    totalCount,
    page,
    pageSize,
    canManage,
    deletingId,
    onDelete,
    onPageChange,
    onPageSizeChange,
}: CategoryTableCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">Product Categories ({totalCount})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                {categories.length === 0 ? (
                    <div className="p-10 text-center text-sm text-muted-foreground">
                        No categories match your search.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[680px] text-sm">
                            <thead>
                                <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                    <th className="px-6">Category</th>
                                    <th className="px-3">Slug</th>
                                    <th className="px-3 text-right">Products</th>
                                    <th className="px-3">Status</th>
                                    <th className="px-3">Sitemap</th>
                                    {canManage ? <th className="px-6 text-right">Actions</th> : null}
                                </tr>
                            </thead>
                            <tbody>
                                {categories.map((cat) => (
                                    <tr key={cat.id} className="h-14 border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                        <td className="px-6 py-2.5">
                                            {canManage ? (
                                                <Link
                                                    href={adminRoutes.categoryEdit(cat.id)}
                                                    className="flex items-center gap-3 font-medium text-foreground hover:text-primary"
                                                >
                                                    <AdminProductThumb src={cat.imageUrl} alt={cat.name} className="h-9 w-9" />
                                                    <span className="truncate">{cat.name}</span>
                                                </Link>
                                            ) : (
                                                <div className="flex items-center gap-3 font-medium text-foreground">
                                                    <AdminProductThumb src={cat.imageUrl} alt={cat.name} className="h-9 w-9" />
                                                    <span className="truncate">{cat.name}</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-3 font-mono text-xs text-muted-foreground">{cat.slug}</td>
                                        <td className="px-3 text-right tabular-nums">{cat.productCount}</td>
                                        <td className="px-3">
                                            <Badge
                                                className={`rounded-full text-xs ${
                                                    cat.isActive ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-secondary text-muted-foreground'
                                                }`}
                                            >
                                                {cat.isActive ? 'Active' : 'Hidden'}
                                            </Badge>
                                        </td>
                                        <td className="px-3">
                                            <Badge
                                                className={`rounded-full text-xs ${
                                                    cat.includeInSitemap ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-surface-muted text-muted-foreground'
                                                }`}
                                            >
                                                {cat.includeInSitemap ? 'Indexed' : 'Excluded'}
                                            </Badge>
                                        </td>
                                        {canManage ? (
                                            <td className="px-6 text-right">
                                                <div className="inline-flex items-center gap-1">
                                                    <Link
                                                        href={adminRoutes.categoryEdit(cat.id)}
                                                        className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-8 px-2.5 text-xs')}
                                                    >
                                                        <Pencil className="mr-1 h-3.5 w-3.5" />
                                                        Edit
                                                    </Link>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="icon"
                                                        disabled={deletingId === cat.id}
                                                        onClick={() => onDelete(cat.id)}
                                                        aria-label={`Delete ${cat.name}`}
                                                        className="h-8 w-8 text-destructive"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                </div>
                                            </td>
                                        ) : null}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                <AdminPagination
                    page={page}
                    pageSize={pageSize}
                    totalItems={totalCount}
                    pageSizeOptions={[10, 20, 50, 100]}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                />
            </CardContent>
        </Card>
    );
}
