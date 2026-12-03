import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { adminRoutes } from '@/lib/routes';
import { deleteAdminCategory, slugifyTitle } from '../services/catalogService';
import type { CategoryFormValues, CategoryRow } from '../types';

export function useCategoryManager(categories: CategoryRow[]) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);
    const [editingId, setEditingId] = useState<string | null>(null);

    const form = useForm<CategoryFormValues>({
        name: '',
        slug: '',
        description: '',
        image_url: '',
        seo_title: '',
        seo_description: '',
        include_in_sitemap: true,
        sitemap_priority: 0.7,
        sitemap_change_freq: 'weekly',
        sort_order: 0,
        is_active: true,
    });

    const loadForEdit = (category: CategoryRow) => {
        setEditingId(category.id);
        form.setData({
            name: category.name,
            slug: category.slug,
            description: category.description,
            image_url: category.imageUrl,
            seo_title: category.seoTitle,
            seo_description: category.seoDescription,
            include_in_sitemap: category.includeInSitemap,
            sitemap_priority: category.sitemapPriority,
            sitemap_change_freq: category.sitemapChangeFreq,
            sort_order: category.sortOrder,
            is_active: category.isActive,
        });
        form.clearErrors();
    };

    const resetForm = () => {
        setEditingId(null);
        form.reset();
        form.clearErrors();
    };

    const handleSave = (event: React.FormEvent) => {
        event.preventDefault();
        const computedSlug = form.data.slug || slugifyTitle(form.data.name);

        form.transform((data) => ({ ...data, slug: computedSlug }));

        const targetUrl = editingId ? adminRoutes.categoryItem(editingId) : adminRoutes.categories();
        const options = {
            preserveScroll: true,
            onSuccess: () => resetForm(),
            onError: (errors: Record<string, string>) => toast.error(Object.values(errors)[0] || 'Failed to save category'),
        };

        if (editingId) {
            form.put(targetUrl, options);
        } else {
            form.post(targetUrl, options);
        }
    };

    const handleDelete = (id: string) => {
        deleteAdminCategory(id, () => {
            if (editingId === id) resetForm();
        });
    };

    const totalPages = Math.max(1, Math.ceil(categories.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedCategories = categories.slice((safePage - 1) * pageSize, safePage * pageSize);

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    return {
        form,
        editingId,
        safePage,
        pageSize,
        pagedCategories,
        loadForEdit,
        resetForm,
        handleSave,
        handleDelete,
        setPage,
        handlePageSizeChange,
    };
}
