import { router } from '@inertiajs/react';
import { adminRoutes } from '@/lib/routes';
import type { UploadedAssetResponse } from '../types';

export async function uploadMediaFile(file: File, folder = 'products', alt = ''): Promise<UploadedAssetResponse> {
    const csrf = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content || '';
    const body = new FormData();
    body.append('file', file);
    body.append('folder', folder);
    if (alt) {
        body.append('alt', alt);
    }

    const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'X-CSRF-TOKEN': csrf,
        },
        body,
    });

    const json = (await res.json()) as UploadedAssetResponse;
    if (!res.ok || !json.ok) {
        return {
            ok: false,
            error: json.error || `Failed uploading ${file.name}`,
        };
    }

    return json;
}

export function deleteMediaAsset(id: string, onFinish?: () => void): void {
    router.delete(adminRoutes.mediaDelete(id), {
        preserveScroll: true,
        onFinish,
    });
}
