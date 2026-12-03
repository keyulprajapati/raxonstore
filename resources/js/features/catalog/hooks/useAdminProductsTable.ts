import { router } from '@inertiajs/react';
import { type RowSelectionState } from '@tanstack/react-table';
import { useRef, useState } from 'react';
import { adminRoutes } from '@/lib/routes';
import type { ProductStatus } from '@/types';
import { bulkUpdateProductsStatus, deleteAdminProduct, visitAdminProducts } from '../services/catalogService';
import type { AdminProductRow, ProductsIndexProps } from '../types';

export function useAdminProductsTable(props: ProductsIndexProps) {
    const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
    const [searchValue, setSearchValue] = useState(props.initialQuery);
    const [showAdvanced, setShowAdvanced] = useState(
        props.initialCategory !== 'ALL' ||
            props.initialMarketplace !== 'ALL' ||
            props.initialSitemap !== 'ALL' ||
            props.initialSort !== 'default',
    );
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [deleteTarget, setDeleteTarget] = useState<AdminProductRow | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const updateQueryParams = (
        patch: Partial<{
            status: string;
            q: string;
            category: string;
            marketplace: string;
            sitemap: string;
            sort: string;
            page: number;
            pageSize: number;
        }>,
    ) => {
        visitAdminProducts({
            status: patch.status ?? props.initialStatus,
            q: patch.q ?? searchValue,
            category: patch.category ?? props.initialCategory,
            marketplace: patch.marketplace ?? props.initialMarketplace,
            sitemap: patch.sitemap ?? props.initialSitemap,
            sort: patch.sort ?? props.initialSort,
            page: patch.page ?? 1,
            pageSize: patch.pageSize ?? props.pageSize,
        });
    };

    const handleSearchChange = (value: string) => {
        setSearchValue(value);
        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            updateQueryParams({ q: value });
        }, 250);
    };

    const clearSearch = () => {
        if (debounceRef.current) clearTimeout(debounceRef.current);
        setSearchValue('');
        updateQueryParams({ q: '' });
    };

    const resetAllFilters = () => {
        setSearchValue('');
        router.visit(adminRoutes.products());
    };

    const selectedIds = Object.keys(rowSelection).filter((key) => rowSelection[key]);

    const handleBulkStatus = (nextStatus: ProductStatus) => {
        setSubmitting(true);
        bulkUpdateProductsStatus(selectedIds.map(Number), nextStatus, {
            onSuccess: () => setRowSelection({}),
            onFinish: () => setSubmitting(false),
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteTarget) return;
        setSubmitting(true);
        deleteAdminProduct(deleteTarget.id, {
            onSuccess: () => setDeleteTarget(null),
            onFinish: () => setSubmitting(false),
        });
    };

    const advancedCount =
        (props.initialCategory !== 'ALL' ? 1 : 0) +
        (props.initialMarketplace !== 'ALL' ? 1 : 0) +
        (props.initialSitemap !== 'ALL' ? 1 : 0) +
        (props.initialSort !== 'default' ? 1 : 0);

    return {
        viewMode,
        setViewMode,
        searchValue,
        showAdvanced,
        setShowAdvanced,
        rowSelection,
        setRowSelection,
        deleteTarget,
        setDeleteTarget,
        submitting,
        selectedIds,
        advancedCount,
        handleSearchChange,
        clearSearch,
        resetAllFilters,
        updateQueryParams,
        handleBulkStatus,
        handleConfirmDelete,
    };
}
