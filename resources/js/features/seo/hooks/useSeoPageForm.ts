import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { adminRoutes } from '@/lib/routes';
import type { PageSeoRow } from '../types';

const EMPTY_PAGE_SEO: PageSeoRow & { structured_data_json: string } = {
    id: '',
    page_key: '',
    path: '/',
    title: '',
    seo_title: '',
    seo_description: '',
    seo_keywords: '',
    og_title: '',
    og_description: '',
    og_image: '',
    canonical_url: '',
    no_index: false,
    no_follow: false,
    hero_headline: '',
    hero_body: '',
    include_in_sitemap: true,
    sitemap_priority: 0.8,
    sitemap_change_freq: 'weekly',
    structured_data_json: '',
};

export function useSeoPageForm(pages: PageSeoRow[]) {
    const [selectedId, setSelectedId] = useState(pages[0]?.id || '');
    const initial = pages.find((page) => page.id === selectedId) || pages[0];

    const form = useForm<PageSeoRow & { structured_data_json: string }>(
        initial ? { ...initial, structured_data_json: '' } : EMPTY_PAGE_SEO,
    );

    const selectPage = (page: PageSeoRow) => {
        setSelectedId(page.id);
        form.setData({ ...page, structured_data_json: '' });
        form.clearErrors();
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(adminRoutes.seoUpsert(), {
            preserveScroll: true,
            onError: (errors) => toast.error(Object.values(errors)[0] || 'Failed to save SEO settings'),
        });
    };

    return {
        form,
        selectPage,
        submit,
    };
}
