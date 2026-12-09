import { useMemo, useState } from 'react';
import { deleteAdminCategory } from '../services/catalogService';
import type { CategoryRow } from '../types';

export function useCategoryManager(categories: CategoryRow[]) {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const filteredCategories = useMemo(() => {
        const needle = search.trim().toLowerCase();
        if (!needle) {
            return categories;
        }

        return categories.filter(
            (cat) => cat.name.toLowerCase().includes(needle) || cat.slug.toLowerCase().includes(needle),
        );
    }, [categories, search]);

    const handleSearchChange = (value: string) => {
        setSearch(value);
        setPage(1);
    };

    const handleDelete = (id: string) => {
        setDeletingId(id);
        deleteAdminCategory(id, () => {
            setDeletingId(null);
        });
    };

    const totalPages = Math.max(1, Math.ceil(filteredCategories.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedCategories = filteredCategories.slice((safePage - 1) * pageSize, safePage * pageSize);

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    return {
        search,
        handleSearchChange,
        filteredCount: filteredCategories.length,
        safePage,
        pageSize,
        pagedCategories,
        deletingId,
        handleDelete,
        setPage,
        handlePageSizeChange,
    };
}
