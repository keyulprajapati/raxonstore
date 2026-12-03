import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { adminRoutes } from '@/lib/routes';
import type { StorefrontRouteOption } from '@/types';
import { deleteCustomSitemapEntry, patchSitemapControl } from '../services/seoService';
import type { CustomEntryFormValues, SitemapRow } from '../types';

export function useSitemapManager(rows: SitemapRow[], availableRoutes: StorefrontRouteOption[]) {
    const [updating, setUpdating] = useState(false);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [selectedPresetPath, setSelectedPresetPath] = useState('');

    const customForm = useForm<CustomEntryFormValues>({
        path: '',
        label: '',
        priority: 0.7,
        change_freq: 'monthly',
        is_active: true,
    });

    const handlePresetPathChange = (val: string | null) => {
        if (!val) return;
        setSelectedPresetPath(val);
        if (val === '__custom__') {
            customForm.setData('path', '');
            return;
        }
        customForm.setData('path', val);
        const match = availableRoutes.find((option) => option.path === val);
        if (match) {
            customForm.setData('label', match.label);
        }
    };

    const handleToggle = (row: SitemapRow, checked: boolean) => {
        setUpdating(true);
        patchSitemapControl(row, { include_in_sitemap: checked }, () => setUpdating(false));
    };

    const handlePriorityOrFreq = (row: SitemapRow, priority: number, changeFreq: string) => {
        setUpdating(true);
        patchSitemapControl(
            row,
            {
                include_in_sitemap: row.includeInSitemap,
                priority,
                change_freq: changeFreq,
            },
            () => setUpdating(false),
        );
    };

    const handleAddCustom = (event: React.FormEvent) => {
        event.preventDefault();
        customForm.post(adminRoutes.sitemapsCustom(), {
            preserveScroll: true,
            onSuccess: () => {
                customForm.reset();
                setSelectedPresetPath('');
            },
            onError: (errors) => toast.error(Object.values(errors)[0] || 'Failed to add URL'),
        });
    };

    const handleDeleteCustom = (id: string) => {
        setUpdating(true);
        deleteCustomSitemapEntry(id, () => setUpdating(false));
    };

    const activeCount = rows.filter((row) => row.includeInSitemap).length;
    const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedRows = rows.slice((safePage - 1) * pageSize, safePage * pageSize);

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    return {
        updating,
        safePage,
        pageSize,
        pagedRows,
        activeCount,
        selectedPresetPath,
        customForm,
        setPage,
        handlePageSizeChange,
        handlePresetPathChange,
        handleToggle,
        handlePriorityOrFreq,
        handleAddCustom,
        handleDeleteCustom,
    };
}
