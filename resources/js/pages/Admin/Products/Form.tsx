import { Link } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
    ProductBasicDetailsCard,
    ProductContentCard,
    ProductLivePreview,
    ProductMarketplaceLinksCard,
    ProductMediaCard,
    ProductSeoCard,
    useProductForm,
    type ProductEditorValues,
} from '@/features/catalog';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminRoutes, storefrontRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { MediaSelectOption } from '@/types';

interface ProductFormProps {
    mode: 'create' | 'edit';
    productId?: string;
    initialValues: ProductEditorValues;
    categories: Array<{ id: string; name: string }>;
    mediaAssets: MediaSelectOption[];
    siteUrl: string;
}

export default function Form({ mode, productId, initialValues, categories, mediaAssets, siteUrl }: ProductFormProps) {
    const {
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
    } = useProductForm({ mode, productId, initialValues, mediaAssets });

    const selectedCategoryName = categories.find((cat) => cat.id === form.data.category_id)?.name;

    return (
        <AdminLayout title={mode === 'create' ? 'Create Product' : 'Edit Product'}>
            <form onSubmit={submit} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Link href={adminRoutes.products()} className={cn(buttonVariants({ variant: 'outline' }), 'h-9 px-3 text-xs font-medium')}>
                            <ArrowLeft className="mr-1.5 h-4 w-4" />
                            Back
                        </Link>
                        <div>
                            <p className="font-heading text-base font-semibold text-foreground">
                                {mode === 'create' ? 'Create New Product' : 'Edit Product'}
                            </p>
                            <p className="text-xs text-muted-foreground">Changes reflect in the real-time preview panel on the right.</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2.5">
                        {mode === 'edit' && form.data.slug ? (
                            <a
                                href={storefrontRoutes.productShow(form.data.slug)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(buttonVariants({ variant: 'outline' }), 'h-9 px-3.5 text-xs font-medium')}
                            >
                                Open Live Page
                            </a>
                        ) : null}
                        <Button type="submit" disabled={form.processing} className="h-9 px-4 text-xs font-medium">
                            <Save className="mr-1.5 h-4 w-4" />
                            {form.processing ? 'Saving...' : mode === 'create' ? 'Publish Product' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                <div className="grid items-start gap-6 xl:grid-cols-12">
                    <div className="space-y-6 xl:col-span-7">
                        <ProductBasicDetailsCard form={form} categories={categories} onGenerateSlug={generateSlug} />
                        <ProductMarketplaceLinksCard form={form} />
                        <ProductMediaCard
                            form={form}
                            assets={recentAssets}
                            uploadingThumb={uploadingThumb}
                            uploadingGallery={uploadingGallery}
                            onThumbnailUpload={handleThumbnailUpload}
                            onGalleryUpload={handleGalleryUpload}
                        />
                        <ProductContentCard
                            form={form}
                            highlightDraft={highlightDraft}
                            onHighlightDraftChange={setHighlightDraft}
                            onAddHighlight={addHighlight}
                            onRemoveHighlight={removeHighlight}
                        />
                        <ProductSeoCard form={form} assets={recentAssets} />
                    </div>

                    <div className="xl:sticky xl:top-20 xl:col-span-5">
                        <ProductLivePreview values={form.data} categoryName={selectedCategoryName} siteUrl={siteUrl} />
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
