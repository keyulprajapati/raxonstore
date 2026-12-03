import { Trash2 } from 'lucide-react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { CategoryRow } from '../types';

interface CategoryTableCardProps {
    categories: CategoryRow[];
    totalCount: number;
    page: number;
    pageSize: number;
    processing: boolean;
    onEdit: (category: CategoryRow) => void;
    onDelete: (id: string) => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
}

export function CategoryTableCard({
    categories,
    totalCount,
    page,
    pageSize,
    processing,
    onEdit,
    onDelete,
    onPageChange,
    onPageSizeChange,
}: CategoryTableCardProps) {
    return (
        <Card className="border-border shadow-none lg:col-span-7">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Product Categories ({totalCount})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <table className="w-full text-[13px]">
                    <thead>
                        <tr className="h-[34px] border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                            <th className="px-4">Name</th>
                            <th className="px-3">Slug</th>
                            <th className="px-3">Products</th>
                            <th className="px-3">Status</th>
                            <th className="px-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {categories.map((cat) => (
                            <tr key={cat.id} className="h-[36px] border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                <td className="px-4 py-2 font-medium">{cat.name}</td>
                                <td className="px-3 font-mono text-xs text-muted-foreground">{cat.slug}</td>
                                <td className="px-3 tabular-nums">{cat.productCount}</td>
                                <td className="px-3">
                                    <Badge
                                        className={`rounded-full text-[10px] ${
                                            cat.isActive ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-secondary text-muted-foreground'
                                        }`}
                                    >
                                        {cat.isActive ? 'Active' : 'Hidden'}
                                    </Badge>
                                </td>
                                <td className="px-4 text-right">
                                    <div className="inline-flex items-center gap-1">
                                        <Button type="button" variant="ghost" size="sm" onClick={() => onEdit(cat)} className="h-7 text-xs">
                                            Edit
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            disabled={processing}
                                            onClick={() => onDelete(cat.id)}
                                            aria-label="Delete category"
                                            className="h-7 w-7 text-destructive"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <AdminPagination
                    page={page}
                    pageSize={pageSize}
                    totalItems={totalCount}
                    pageSizeOptions={[10, 20, 50]}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                />
            </CardContent>
        </Card>
    );
}
