import { AmazonBrandIcon, FlipkartBrandIcon } from '@/components/brand/marketplace-icons';
import { ProductGallery } from '@/components/storefront/product-gallery';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { ArrowUpRight, CheckCircle2, Eye } from 'lucide-react';
import type { ProductEditorValues } from '../types';

interface ProductFullWidthPreviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    values: ProductEditorValues;
    categoryName?: string;
    cleanBaseUrl: string;
    effectiveSlug: string;
    thumbnailUrl: string;
    galleryImages: Array<{ url: string; alt: string }>;
}

export function ProductFullWidthPreviewDialog({
    open,
    onOpenChange,
    values,
    categoryName,
    cleanBaseUrl,
    effectiveSlug,
    thumbnailUrl,
    galleryImages,
}: ProductFullWidthPreviewDialogProps) {
    const hasAmazon = Boolean(values.amazon_url?.trim());
    const hasFlipkart = Boolean(values.flipkart_url?.trim());
    const highlights = (values.highlights || []).filter(Boolean);
    const specifications = (values.specifications || []).filter((s) => s.label?.trim() || s.value?.trim());

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] w-[95vw] max-w-[1240px] gap-0 overflow-y-auto p-0 sm:max-w-[1240px]">
                <DialogHeader className="border-border bg-canvas sticky top-0 z-10 flex flex-row items-center justify-between border-b px-6 py-3.5 pr-12">
                    <div className="flex items-center gap-2.5">
                        <Eye className="text-primary h-4 w-4" />
                        <DialogTitle className="font-heading text-sm font-semibold">Full-Width Storefront Page Preview</DialogTitle>
                        <Badge className="rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Real-Time</Badge>
                    </div>
                    <span className="text-muted-foreground hidden font-mono text-[11px] sm:inline">
                        {cleanBaseUrl}/products/{effectiveSlug}
                    </span>
                </DialogHeader>

                <div className="bg-canvas p-5 sm:p-8">
                    <div className="mx-auto max-w-[1160px] space-y-5">
                        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                            <span>Home</span>
                            <span>/</span>
                            <span>Products</span>
                            {categoryName ? (
                                <>
                                    <span>/</span>
                                    <span>{categoryName}</span>
                                </>
                            ) : null}
                            <span>/</span>
                            <span className="text-foreground max-w-md truncate font-medium">{values.name || 'Untitled Product'}</span>
                        </div>

                        <div className="border-border grid gap-8 rounded-lg border bg-white p-5 sm:p-8 lg:grid-cols-12">
                            <div className="lg:col-span-5">
                                <ProductGallery thumbnailUrl={thumbnailUrl} images={galleryImages} productName={values.name || 'Product preview'} />
                            </div>

                            <div className="flex flex-col lg:col-span-7">
                                <div className="flex flex-wrap items-center gap-2">
                                    {categoryName ? (
                                        <Badge className="border-primary/20 bg-accent text-accent-foreground rounded-full border text-[11px] font-medium">
                                            {categoryName}
                                        </Badge>
                                    ) : null}
                                    {values.sku ? (
                                        <span className="bg-secondary text-muted-foreground rounded-md px-2 py-0.5 font-mono text-[11px]">
                                            {values.sku}
                                        </span>
                                    ) : null}
                                    <Badge
                                        className={`rounded-full text-[11px] ${
                                            values.status === 'ACTIVE' ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-[#FEF3DC] text-[#8A5A00]'
                                        }`}
                                    >
                                        {values.status || 'ACTIVE'}
                                    </Badge>
                                </div>

                                <h2 className="font-heading text-foreground mt-3 text-xl leading-snug font-semibold sm:text-2xl">
                                    {values.name || 'Product title will appear here'}
                                </h2>

                                <p className="text-muted-foreground mt-4 text-[14px] leading-relaxed">
                                    {values.short_description || 'Short summary appears here.'}
                                </p>

                                <div className="border-border bg-canvas mt-6 space-y-3 rounded-lg border p-4">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="text-foreground font-medium">Available via Official Marketplace Partners</span>
                                        <span className="text-muted-foreground">Direct verified redirect</span>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {hasAmazon ? (
                                            <Button type="button" size="lg" className="h-10 min-w-[180px] flex-1">
                                                <AmazonBrandIcon className="mr-2 h-4 w-4" />
                                                Buy on Amazon
                                                <ArrowUpRight className="ml-1.5 h-4 w-4" />
                                            </Button>
                                        ) : null}
                                        {hasFlipkart ? (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="lg"
                                                className="border-border hover:border-primary h-10 min-w-[180px] flex-1 bg-white"
                                            >
                                                <FlipkartBrandIcon className="mr-2 h-4 w-4" />
                                                Buy on Flipkart
                                                <ArrowUpRight className="ml-1.5 h-4 w-4" />
                                            </Button>
                                        ) : null}
                                        {!hasAmazon && !hasFlipkart ? (
                                            <p className="text-muted-foreground text-xs">
                                                Add an Amazon or Flipkart URL in the editor to display CTA buttons.
                                            </p>
                                        ) : null}
                                    </div>
                                </div>

                                {highlights.length > 0 ? (
                                    <div className="mt-6 space-y-2.5">
                                        <h3 className="font-heading text-foreground text-sm font-semibold">Key Highlights</h3>
                                        <ul className="space-y-2">
                                            {highlights.map((item, idx) => (
                                                <li key={idx} className="text-muted-foreground flex items-start gap-2 text-[13px]">
                                                    <CheckCircle2 className="text-primary mt-0.5 h-4 w-4 shrink-0" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : null}

                                <Separator className="my-6" />

                                <div className="space-y-2.5">
                                    <h3 className="font-heading text-foreground text-sm font-semibold">Product Overview</h3>
                                    <p className="text-muted-foreground text-[13px] leading-relaxed whitespace-pre-line">
                                        {values.description || values.short_description || 'Full product overview appears here.'}
                                    </p>
                                </div>

                                {specifications.length > 0 ? (
                                    <div className="mt-6 space-y-2.5">
                                        <h3 className="font-heading text-foreground text-sm font-semibold">Specifications</h3>
                                        <div className="border-border overflow-hidden rounded-md border">
                                            <table className="w-full text-[13px]">
                                                <tbody>
                                                    {specifications.map((spec, idx) => (
                                                        <tr key={idx} className="border-border border-b last:border-b-0">
                                                            <th className="bg-canvas text-muted-foreground w-44 px-3 py-2 text-left text-xs font-medium">
                                                                {spec.label}
                                                            </th>
                                                            <td className="text-foreground px-3 py-2">{spec.value}</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
