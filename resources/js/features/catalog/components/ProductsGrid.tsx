import { Link } from '@inertiajs/react';
import { ExternalLink, Package } from 'lucide-react';
import { useState } from 'react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { buttonVariants } from '@/components/ui/button';
import { optimizeImageUrl } from '@/lib/images';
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

function GridProductThumb({ src, alt }: { src?: string | null; alt: string }) {
    const [failed, setFailed] = useState(false);
    const resolved = src && src !== '/images/placeholder-product.png' ? optimizeImageUrl(src, 360) : '';

    return (
        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg border border-border bg-canvas">
            {resolved && !failed ? (
                <img
                    src={resolved}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailed(true)}
                    className="h-full w-full object-contain p-3 mix-blend-multiply"
                />
            ) : (
                <Package aria-hidden="true" className="h-10 w-10 text-muted-foreground/45" />
            )}
        </div>
    );
}

export function ProductsGrid({ products, page, pageSize, totalItems, onPageChange, onPageSizeChange }: ProductsGridProps) {
    return (
        <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((item) => (
                    <div key={item.id} className="flex flex-col rounded-xl border border-border bg-white p-4">
                        <GridProductThumb src={item.thumbnailUrl} alt={item.name} />
                        <div className="mt-3.5 flex items-center justify-between gap-2">
                            <ProductStatusBadge status={item.status} />
                            <span className="text-xs font-medium tabular-nums text-muted-foreground">{item.clickCount} clicks</span>
                        </div>
                        <h3 className="mt-2 line-clamp-2 font-heading text-sm font-semibold">{item.name}</h3>
                        <div className="mt-auto flex items-center gap-2 pt-4">
                            <Link href={adminRoutes.productEdit(item.id)} className={cn(buttonVariants({ variant: 'outline' }), 'h-9 flex-1 text-xs font-medium')}>
                                Edit &amp; Preview
                            </Link>
                            <a
                                href={storefrontRoutes.productShow(item.slug)}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Open ${item.name}`}
                                className={cn(buttonVariants({ variant: 'outline', size: 'icon' }), 'h-9 w-9 shrink-0')}
                            >
                                <ExternalLink className="h-4 w-4" />
                            </a>
                        </div>
                    </div>
                ))}
            </div>
            <div className="overflow-hidden rounded-xl border border-border bg-white">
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
