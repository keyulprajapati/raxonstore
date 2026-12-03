import { Link } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { buttonVariants } from '@/components/ui/button';
import { adminRoutes, storefrontRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { AdminProductRow } from '../types';
import { ProductStatusBadge } from './ProductStatusBadge';

interface ProductsGridProps {
    products: AdminProductRow[];
    page: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
}

export function ProductsGrid({ products, page, pageSize, totalItems, onPageChange, onPageSizeChange }: ProductsGridProps) {
    return (
        <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((item) => (
                    <div key={item.id} className="flex flex-col rounded-lg border border-border bg-white p-3.5">
                        <div className="relative aspect-[4/3] overflow-hidden rounded border border-border bg-canvas">
                            <img src={item.thumbnailUrl} alt={item.name} className="h-full w-full object-contain p-3" />
                        </div>
                        <div className="mt-3 flex items-center justify-between gap-2">
                            <ProductStatusBadge status={item.status} />
                            <span className="text-xs font-medium tabular-nums text-muted-foreground">{item.clickCount} clicks</span>
                        </div>
                        <h3 className="mt-2 line-clamp-2 font-heading text-sm font-semibold">{item.name}</h3>
                        <div className="mt-auto flex items-center gap-2 pt-3">
                            <Link href={adminRoutes.productEdit(item.id)} className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 flex-1 text-xs')}>
                                Edit &amp; Preview
                            </Link>
                            <a href={storefrontRoutes.productShow(item.slug)} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-8 text-xs')}>
                                <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>
            <div className="overflow-hidden rounded-lg border border-border bg-white">
                <AdminPagination
                    page={page}
                    pageSize={pageSize}
                    totalItems={totalItems}
                    pageSizeOptions={[10, 20, 50, 100]}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                />
            </div>
        </div>
    );
}
