import { Upload } from 'lucide-react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { useMediaLibrary } from '../hooks/useMediaLibrary';
import type { MediaRow } from '../types';
import { MediaAssetCard } from './MediaAssetCard';

export function MediaLibraryWorkspace({ assets }: { assets: MediaRow[] }) {
    const { canManage } = usePermissions();
    const {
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
    } = useMediaLibrary(assets);

    return (
        <Card className="border-border shadow-none">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3">
                <div>
                    <CardTitle className="font-heading text-[15px] font-semibold">
                        Local Project Storage (<code>storage/app/uploads/</code> &amp; <code>public/images/</code>)
                    </CardTitle>
                    <p className="text-xs text-muted-foreground">
                        All project thumbnails, gallery photos, and uploaded assets stored locally in this repository (no S3 or cloud storage).
                    </p>
                </div>
                {canManage ? (
                    <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-primary px-3 text-xs font-medium text-primary-foreground hover:opacity-95">
                        <Upload className="h-3.5 w-3.5" />
                        {uploading ? 'Uploading...' : 'Upload Image'}
                        <input type="file" accept="image/*" multiple className="sr-only" disabled={uploading} onChange={handleUpload} />
                    </label>
                ) : null}
            </CardHeader>

            <CardContent className="p-4">
                {assets.length === 0 ? (
                    <div className="relative rounded-md border border-dashed border-border bg-canvas p-10 text-center">
                        <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-3.5 w-3.5 border-t-2 border-l-2 border-primary" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-2.5 bottom-2.5 h-3.5 w-3.5 border-r-2 border-b-2 border-primary" />
                        <p className="font-heading text-sm font-semibold">No images found in project storage</p>
                        <p className="mt-1 text-xs text-muted-foreground">Upload images here or directly from the Product Editor.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                            {pagedAssets.map((asset) => (
                                <MediaAssetCard
                                    key={asset.id}
                                    asset={asset}
                                    canDelete={canManage}
                                    isDeleting={deletingId === asset.id}
                                    onCopy={copyPath}
                                    onDelete={handleDelete}
                                />
                            ))}
                        </div>
                        <div className="overflow-hidden rounded-md border border-border">
                            <AdminPagination
                                page={safePage}
                                pageSize={pageSize}
                                totalItems={assets.length}
                                pageSizeOptions={[8, 12, 24, 48]}
                                onPageChange={setPage}
                                onPageSizeChange={handlePageSizeChange}
                            />
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
