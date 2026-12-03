export interface MediaRow {
    id: string;
    originalName: string;
    sizeBytes: number;
    url: string;
    folder: string;
    isDeletable: boolean;
}

export interface UploadedAssetResponse {
    ok: boolean;
    error?: string;
    data?: {
        id: string;
        url: string;
        originalName: string;
        folder: string;
        sizeBytes: number;
    };
}
