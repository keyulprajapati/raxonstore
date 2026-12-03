import { router } from '@inertiajs/react';
import { adminRoutes } from '@/lib/routes';
import type { SitemapRow } from '../types';

export function patchSitemapControl(
    row: SitemapRow,
    payload: {
        include_in_sitemap: boolean;
        priority?: number;
        change_freq?: string;
    },
    onFinish?: () => void,
): void {
    router.patch(
        adminRoutes.sitemapsControl(),
        {
            type: row.type,
            id: Number(row.id),
            ...payload,
        },
        {
            preserveScroll: true,
            onFinish,
        },
    );
}

export function deleteCustomSitemapEntry(id: string, onFinish?: () => void): void {
    router.delete(adminRoutes.sitemapsCustomDelete(id), {
        preserveScroll: true,
        onFinish,
    });
}
