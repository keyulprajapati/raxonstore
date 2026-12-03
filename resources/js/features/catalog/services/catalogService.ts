import { router } from '@inertiajs/react';
import { adminRoutes } from '@/lib/routes';
import type { ProductStatus } from '@/types';
import type { CatalogFilterState } from '../types';

export function buildExplorerUrl(basePath: '/' | '/products', filters: CatalogFilterState, page = 1): string {
    const params = new URLSearchParams();
    if (filters.q.trim()) params.set('q', filters.q.trim());
    if (filters.category) params.set('category', filters.category);
    if (filters.marketplace !== 'ALL') params.set('marketplace', filters.marketplace.toLowerCase());
    if (filters.featured) params.set('featured', '1');
    if (filters.sort !== 'default') params.set('sort', filters.sort);
    if (page > 1) params.set('page', String(page));

    const qs = params.toString();
    return qs ? `${basePath}?${qs}` : basePath;
}

export function visitAdminProducts(params: {
    status?: string;
    q?: string;
    category?: string;
    marketplace?: string;
    sitemap?: string;
    sort?: string;
    page?: number;
    pageSize?: number;
}): void {
    const searchParams = new URLSearchParams();
    if (params.status && params.status !== 'ALL') searchParams.set('status', params.status);
    if (params.q?.trim()) searchParams.set('q', params.q.trim());
    if (params.category && params.category !== 'ALL') searchParams.set('category', params.category);
    if (params.marketplace && params.marketplace !== 'ALL') searchParams.set('marketplace', params.marketplace);
    if (params.sitemap && params.sitemap !== 'ALL') searchParams.set('sitemap', params.sitemap);
    if (params.sort && params.sort !== 'default') searchParams.set('sort', params.sort);
    if (params.page && params.page > 1) searchParams.set('page', String(params.page));
    if (params.pageSize && params.pageSize !== 20) searchParams.set('pageSize', String(params.pageSize));

    const qs = searchParams.toString();
    router.visit(qs ? `${adminRoutes.products()}?${qs}` : adminRoutes.products(), { preserveScroll: true });
}

export function bulkUpdateProductsStatus(
    ids: number[],
    status: ProductStatus,
    callbacks?: { onSuccess?: () => void; onFinish?: () => void },
): void {
    router.post(
        adminRoutes.productsBulkStatus(),
        { ids, status },
        {
            preserveScroll: true,
            onSuccess: callbacks?.onSuccess,
            onFinish: callbacks?.onFinish,
        },
    );
}

export function deleteAdminProduct(
    id: string,
    callbacks?: { onSuccess?: () => void; onFinish?: () => void },
): void {
    router.delete(adminRoutes.productEdit(id), {
        preserveScroll: true,
        onSuccess: callbacks?.onSuccess,
        onFinish: callbacks?.onFinish,
    });
}

export function deleteAdminCategory(id: string, onSuccess?: () => void): void {
    router.delete(adminRoutes.categoryItem(id), {
        preserveScroll: true,
        onSuccess,
    });
}

export function slugifyTitle(input: string): string {
    return input
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 120);
}
