import { router } from '@inertiajs/react';
import { useState } from 'react';
import { toast } from 'sonner';
import { deleteMediaAsset, uploadMediaFile } from '../services/mediaService';
import type { MediaRow } from '../types';

export function useMediaLibrary(assets: MediaRow[]) {
    const [uploading, setUploading] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(12);

    const totalPages = Math.max(1, Math.ceil(assets.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedAssets = assets.slice((safePage - 1) * pageSize, safePage * pageSize);

    const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(event.target.files || []);
        if (!files.length) return;

        setUploading(true);
        try {
            let hasSuccess = false;
            for (const file of files) {
                const res = await uploadMediaFile(file, 'products');
                if (!res.ok) {
                    toast.error(res.error || `Failed uploading ${file.name}`);
                } else {
                    hasSuccess = true;
                }
            }
            if (hasSuccess) {
                toast.success('File(s) saved to project local storage');
                router.reload({ only: ['assets'] });
            }
        } finally {
            setUploading(false);
            event.target.value = '';
        }
    };

    const handleDelete = (id: string) => {
        setDeletingId(id);
        deleteMediaAsset(id, () => setDeletingId(null));
    };

    const copyPath = (url: string) => {
        navigator.clipboard.writeText(url);
        toast.success('Copied URL path');
    };

    const handlePageSizeChange = (size: number) => {
        setPageSize(size);
        setPage(1);
    };

    return {
        uploading,
        deletingId,
        safePage,
        pageSize,
        pagedAssets,
        handleUpload,
        handleDelete,
        copyPath,
        setPage,
        handlePageSizeChange,
    };
}
