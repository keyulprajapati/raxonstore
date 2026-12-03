import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { uploadMediaFile } from '@/features/media';
import { adminRoutes } from '@/lib/routes';
import type { MediaSelectOption } from '@/types';
import { slugifyTitle } from '../services/catalogService';
import type { ProductEditorValues } from '../types';

interface UseProductFormOptions {
    mode: 'create' | 'edit';
    productId?: string;
    initialValues: ProductEditorValues;
    mediaAssets: MediaSelectOption[];
}

export function useProductForm({ mode, productId, initialValues, mediaAssets }: UseProductFormOptions) {
    const [uploadingThumb, setUploadingThumb] = useState(false);
    const [uploadingGallery, setUploadingGallery] = useState(false);
    const [highlightDraft, setHighlightDraft] = useState('');
    const [recentAssets, setRecentAssets] = useState<MediaSelectOption[]>(mediaAssets);

    const form = useForm<ProductEditorValues>(initialValues);

    const uploadToLocalStorage = async (file: File): Promise<string | null> => {
        const json = await uploadMediaFile(file, 'products');
        if (!json.ok || !json.data) {
            toast.error(json.error || 'Upload failed');
            return null;
        }
        const uploaded = json.data;
        setRecentAssets((prev) => [
            {
                id: uploaded.id,
                url: uploaded.url,
                originalName: uploaded.originalName,
                folder: uploaded.folder,
            },
            ...prev,
        ]);
        return uploaded.url;
    };

    const handleThumbnailUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setUploadingThumb(true);
        try {
            const url = await uploadToLocalStorage(file);
            if (url) {
                form.setData('thumbnail_url', url);
                toast.success('Thumbnail uploaded to project storage');
            }
        } finally {
            setUploadingThumb(false);
            event.target.value = '';
        }
    };

    const handleGalleryUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || []);
        if (!files.length) return;
        setUploadingGallery(true);
        try {
            const nextImages = [...form.data.images];
            for (const file of files) {
                const url = await uploadToLocalStorage(file);
                if (url) {
                    nextImages.push({ url, alt: form.data.name || 'Product image' });
                }
            }
            form.setData('images', nextImages);
            toast.success('Gallery image(s) uploaded to project storage');
        } finally {
            setUploadingGallery(false);
            event.target.value = '';
        }
    };

    const generateSlug = () => form.setData('slug', slugifyTitle(form.data.name || ''));

    const addHighlight = () => {
        const trimmed = highlightDraft.trim();
        if (!trimmed) return;
        form.setData('highlights', [...form.data.highlights, trimmed]);
        setHighlightDraft('');
    };

    const removeHighlight = (index: number) => {
        form.setData(
            'highlights',
            form.data.highlights.filter((_, idx) => idx !== index),
        );
    };

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.transform((data) => ({
            ...data,
            category_id: data.category_id ? Number(data.category_id) : null,
            sort_order: Number(data.sort_order || 0),
            sitemap_priority: Number(data.sitemap_priority ?? 0.9),
        }));

        if (mode === 'create') {
            form.post(adminRoutes.products(), {
                onError: (errors) => toast.error(Object.values(errors)[0] || 'Failed to create product'),
            });
        } else if (productId) {
            form.put(adminRoutes.productEdit(productId), {
                preserveScroll: true,
                onError: (errors) => toast.error(Object.values(errors)[0] || 'Failed to update product'),
            });
        }
    };

    return {
        form,
        recentAssets,
        uploadingThumb,
        uploadingGallery,
        highlightDraft,
        setHighlightDraft,
        handleThumbnailUpload,
        handleGalleryUpload,
        generateSlug,
        addHighlight,
        removeHighlight,
        submit,
    };
}
