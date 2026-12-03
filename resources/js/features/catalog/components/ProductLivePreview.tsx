import { ArrowUpRight, Eye, Globe, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { AmazonBrandIcon, FlipkartBrandIcon } from '@/components/brand/marketplace-icons';
import { ProductCard } from '@/components/storefront/product-card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ProductEditorValues } from '../types';
import { ProductFullWidthPreviewDialog } from './ProductFullWidthPreviewDialog';

interface ProductLivePreviewProps {
    values: ProductEditorValues;
    categoryName?: string;
    siteUrl: string;
}

export function ProductLivePreview({ values, categoryName, siteUrl }: ProductLivePreviewProps) {
    const [fullWidthOpen, setFullWidthOpen] = useState(false);

    const cleanBaseUrl = siteUrl.replace(/\/+$/, '');
    const effectiveTitle = values.seo_title?.trim() || values.name || 'Untitled Radiant Product';
    const effectiveDesc =
        values.seo_description?.trim() ||
        values.short_description?.trim() ||
        'Add a meta description or short description to preview how this product appears on Google.';
    const effectiveSlug = values.slug?.trim() || 'product-slug';

    const thumbnailUrl = values.thumbnail_url || '/images/raxon/school-stationery/adjustable-study-table-green.png';
    const galleryImages = (values.images || []).filter((img) => img.url && img.url !== thumbnailUrl);
    const totalImagesCount = 1 + galleryImages.length;

    const hasAmazon = Boolean(values.amazon_url?.trim());
    const hasFlipkart = Boolean(values.flipkart_url?.trim());
    const titleLen = effectiveTitle.length;
    const descLen = effectiveDesc.length;

    return (
        <>
            <div className="overflow-hidden rounded-lg border border-border bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-border bg-canvas px-4 py-2.5">
                    <div className="flex items-center gap-2">
                        <Eye className="h-4 w-4 text-primary" />
                        <span className="font-heading text-xs font-semibold uppercase tracking-wider text-foreground">Live Preview</span>
                        <Badge className="rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Sync</Badge>
                    </div>

                    <Button type="button" variant="outline" size="sm" onClick={() => setFullWidthOpen(true)} className="h-7 bg-white px-2.5 text-[11px]">
                        <Maximize2 className="mr-1.5 h-3 w-3 text-primary" />
                        Full Width Preview
                    </Button>
                </div>

                <Tabs defaultValue="basic" className="p-4">
                    <TabsList className="grid h-8 w-full grid-cols-3">
                        <TabsTrigger value="basic" className="text-xs">
                            Basic Details
                        </TabsTrigger>
                        <TabsTrigger value="card" className="text-xs">
                            Store Card
                        </TabsTrigger>
                        <TabsTrigger value="seo" className="text-xs">
                            Google SERP
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent value="basic" className="mt-4 space-y-3.5">
                        <div className="relative rounded-md border border-border bg-canvas p-3">
                            <div className="relative aspect-[4/3] overflow-hidden rounded border border-border bg-white">
                                <img src={thumbnailUrl} alt={values.name || 'Product thumbnail preview'} className="h-full w-full object-contain p-3" />
                            </div>
                            {totalImagesCount > 1 ? (
                                <span className="absolute right-5 bottom-5 rounded-full border border-border bg-white/95 px-2 py-0.5 text-[10px] font-medium tabular-nums text-muted-foreground">
                                    {totalImagesCount} images
                                </span>
                            ) : null}
                        </div>

                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {categoryName ? <Badge className="rounded-full bg-accent text-[10px] text-accent-foreground">{categoryName}</Badge> : null}
                                <Badge
                                    className={`rounded-full text-[10px] ${
                                        values.status === 'ACTIVE' ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-[#FEF3DC] text-[#8A5A00]'
                                    }`}
                                >
                                    {values.status || 'ACTIVE'}
                                </Badge>
                                {values.sku ? <span className="rounded bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">{values.sku}</span> : null}
                            </div>

                            <h3 className="font-heading text-sm leading-snug font-semibold text-foreground">{values.name || 'Product title will appear here'}</h3>

                            <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">{values.short_description || 'Short summary appears here.'}</p>
                            <p className="truncate font-mono text-[11px] text-muted-foreground">/products/{effectiveSlug}</p>

                            <div className="space-y-2 rounded-md border border-border bg-canvas p-2.5">
                                <p className="text-[11px] font-medium text-muted-foreground">Marketplace Redirects</p>
                                <div className="flex flex-wrap gap-2">
                                    {hasAmazon ? (
                                        <Button type="button" size="sm" className="h-8 flex-1 text-xs">
                                            <AmazonBrandIcon className="mr-1.5 h-3.5 w-3.5" />
                                            Buy on Amazon
                                            <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                                        </Button>
                                    ) : null}
                                    {hasFlipkart ? (
                                        <Button type="button" variant="outline" size="sm" className="h-8 flex-1 bg-white text-xs">
                                            <FlipkartBrandIcon className="mr-1.5 h-3.5 w-3.5" />
                                            Buy on Flipkart
                                            <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                                        </Button>
                                    ) : null}
                                    {!hasAmazon && !hasFlipkart ? (
                                        <p className="text-[11px] text-muted-foreground">Add an Amazon or Flipkart URL to enable redirect buttons.</p>
                                    ) : null}
                                </div>
                            </div>

                            <Button type="button" variant="outline" size="sm" onClick={() => setFullWidthOpen(true)} className="h-8 w-full text-xs">
                                <Maximize2 className="mr-1.5 h-3.5 w-3.5 text-primary" />
                                Open Full-Width Page Preview
                            </Button>
                        </div>
                    </TabsContent>

                    <TabsContent value="card" className="mt-4">
                        <div className="mx-auto max-w-[320px]">
                            <ProductCard
                                isPreview
                                product={{
                                    id: 'preview',
                                    name: values.name || 'Product Title Preview',
                                    slug: effectiveSlug,
                                    shortDescription: values.short_description || 'Short description preview.',
                                    amazonUrl: values.amazon_url || null,
                                    flipkartUrl: values.flipkart_url || null,
                                    thumbnailUrl,
                                    isFeatured: values.is_featured,
                                    category: categoryName ? { name: categoryName, slug: 'preview' } : null,
                                }}
                            />
                        </div>
                    </TabsContent>

                    <TabsContent value="seo" className="mt-4 space-y-4">
                        <div className="space-y-1.5 rounded-md border border-border bg-white p-4">
                            <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Globe className="h-3.5 w-3.5 text-primary" />
                                <span className="truncate">
                                    {cleanBaseUrl}/products/{effectiveSlug}
                                </span>
                            </div>
                            <p className="line-clamp-2 text-[16px] leading-snug font-medium text-[#1a0dab]">{effectiveTitle}</p>
                            <p className="line-clamp-3 text-[12px] leading-relaxed text-[#4d5156]">{effectiveDesc}</p>
                        </div>

                        <div className="space-y-2 rounded-md border border-border bg-canvas p-3 text-[11px]">
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">SEO Title Length</span>
                                <span className={`font-medium tabular-nums ${titleLen > 65 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                                    {titleLen} / 60 chars recommended
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">Meta Description Length</span>
                                <span className={`font-medium tabular-nums ${descLen > 160 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                                    {descLen} / 160 chars recommended
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <span className="text-muted-foreground">XML Sitemap Status</span>
                                <span className="font-medium text-foreground">
                                    {values.include_in_sitemap && !values.no_index
                                        ? `Included (priority ${values.sitemap_priority ?? 0.9}, ${values.sitemap_change_freq ?? 'weekly'})`
                                        : 'Excluded'}
                                </span>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </div>

            {fullWidthOpen ? (
                <ProductFullWidthPreviewDialog
                    open={fullWidthOpen}
                    onOpenChange={setFullWidthOpen}
                    values={values}
                    categoryName={categoryName}
                    cleanBaseUrl={cleanBaseUrl}
                    effectiveSlug={effectiveSlug}
                    thumbnailUrl={thumbnailUrl}
                    galleryImages={galleryImages}
                />
            ) : null}
        </>
    );
}
