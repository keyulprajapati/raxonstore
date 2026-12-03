import { router } from '@inertiajs/react';
import { adminRoutes } from '@/lib/routes';

export function navigateAnalyticsPage(page: number, pageSize: number): void {
    const params = new URLSearchParams();
    if (page > 1) params.set('page', String(page));
    if (pageSize !== 20) params.set('pageSize', String(pageSize));
    const qs = params.toString();

    router.visit(qs ? `${adminRoutes.analytics()}?${qs}` : adminRoutes.analytics(), {
        preserveScroll: true,
    });
}
