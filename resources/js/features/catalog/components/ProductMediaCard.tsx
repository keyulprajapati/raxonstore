import type { InertiaFormProps } from '@inertiajs/react';
import { ImagePlus, Plus, Trash2, Upload } from 'lucide-react';
import { MediaSelect } from '@/components/admin/media-select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { MediaSelectOption } from '@/types';
import type { ProductEditorValues } from '../types';

interface ProductMediaCardProps {
    form: InertiaFormProps<ProductEditorValues>;
    assets: MediaSelectOption[];
    uploadingThumb: boolean;
    uploadingGallery: boolean;
    onThumbnailUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
    onGalleryUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}

export function ProductMediaCard({
    form,
    assets,
    uploadingThumb,
    uploadingGallery,
    onThumbnailUpload,
    onGalleryUpload,
}: ProductMediaCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Thumbnail &amp; Product Gallery (Project Local Storage)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="space-y-2">
                    <Label className="text-xs">Thumbnail Image * (from Local Media Storage)</Label>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="min-w-[220px] flex-1">
                            <MediaSelect
                                value={form.data.thumbnail_url || ''}
                                onChange={(url) => form.setData('thumbnail_url', url)}
                                options={assets}
                                placeholder="Select thumbnail from local storage"
                            />
                        </div>
                        <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-white px-3 text-xs font-medium hover:border-primary">
                            <Upload className="h-3.5 w-3.5 text-primary" />
                            {uploadingThumb ? 'Uploading...' : 'Upload New'}
                            <input type="file" accept="image/*" className="sr-only" disabled={uploadingThumb} onChange={onThumbnailUpload} />
                        </label>
                    </div>
                    {form.errors.thumbnail_url ? <p className="text-[11px] text-destructive">{form.errors.thumbnail_url}</p> : null}
                </div>

                <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                        <Label className="text-xs">Additional Product Images</Label>
                        <div className="flex items-center gap-2">
                            <label className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-md border border-border bg-white px-2.5 text-[11px] font-medium hover:border-primary">
                                <ImagePlus className="h-3.5 w-3.5 text-primary" />
                                {uploadingGallery ? 'Uploading...' : 'Upload Gallery'}
                                <input type="file" accept="image/*" multiple className="sr-only" disabled={uploadingGallery} onChange={onGalleryUpload} />
                            </label>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                    form.setData('images', [...form.data.images, { url: assets[0]?.url || '', alt: form.data.name || '' }])
                                }
                                className="h-7 text-[11px]"
                            >
                                <Plus className="mr-1 h-3 w-3" />
                                Add Image
                            </Button>
                        </div>
                    </div>

                    {form.data.images.length === 0 ? (
                        <p className="text-[11px] text-muted-foreground">No extra gallery images yet. Thumbnail is always included first.</p>
                    ) : (
                        <div className="space-y-2">
                            {form.data.images.map((img, index) => (
                                <div key={index} className="flex flex-wrap items-center gap-2">
                                    <div className="min-w-[200px] flex-1">
                                        <MediaSelect
                                            value={img.url || ''}
                                            onChange={(url) => {
                                                const updated = [...form.data.images];
                                                updated[index] = { ...updated[index], url };
                                                form.setData('images', updated);
                                            }}
                                            options={assets}
                                            placeholder="Select gallery image"
                                        />
                                    </div>
                                    <Input
                                        className="h-8 w-36 text-xs"
                                        placeholder="Alt text"
                                        value={img.alt}
                                        onChange={(e) => {
                                            const updated = [...form.data.images];
                                            updated[index] = { ...updated[index], alt: e.target.value };
                                            form.setData('images', updated);
                                        }}
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Remove image"
                                        onClick={() =>
                                            form.setData(
                                                'images',
                                                form.data.images.filter((_, i) => i !== index),
                                            )
                                        }
                                        className="h-8 w-8 text-destructive"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
