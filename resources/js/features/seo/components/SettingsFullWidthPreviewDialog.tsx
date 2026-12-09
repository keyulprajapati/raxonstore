import { Eye } from 'lucide-react';
import type { HomeCategoryTile } from '@/components/storefront/category-tiles';
import { HeroSection } from '@/components/storefront/hero-section';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { NavLinkItem } from '@/types';

interface SettingsFullWidthPreviewDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    cleanSiteUrl: string;
    brandName: string;
    headerCtaLabel: string;
    headerCtaHref: string;
    headerLinks: NavLinkItem[];
    heroTitle: string;
    heroSubtitle: string;
    primaryLabel: string;
    primaryHref: string;
    secondaryLabel: string;
    secondaryHref: string;
    heroCategories: HomeCategoryTile[];
    activeProductsCount: number;
    footerText: string;
    contactEmail: string;
    footerNotice: string;
    footerCatalogLinks: NavLinkItem[];
    footerQuickLinks: NavLinkItem[];
}

export function SettingsFullWidthPreviewDialog({
    open,
    onOpenChange,
    cleanSiteUrl,
    brandName,
    headerCtaLabel,
    headerCtaHref,
    headerLinks,
    heroTitle,
    heroSubtitle,
    primaryLabel,
    primaryHref,
    secondaryLabel,
    secondaryHref,
    heroCategories,
    activeProductsCount,
    footerText,
    contactEmail,
    footerNotice,
    footerCatalogLinks,
    footerQuickLinks,
}: SettingsFullWidthPreviewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] w-[95vw] max-w-[1240px] gap-0 overflow-y-auto p-0 sm:max-w-[1240px]">
                <DialogHeader className="sticky top-0 z-20 flex flex-row items-center justify-between border-b border-border bg-canvas px-6 py-3.5 pr-12">
                    <div className="flex items-center gap-2.5">
                        <Eye className="h-4 w-4 text-primary" />
                        <DialogTitle className="font-heading text-sm font-semibold">
                            Full-Width Storefront Preview (Header, Hero &amp; Footer)
                        </DialogTitle>
                        <Badge className="rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Real-Time</Badge>
                    </div>
                    <span className="hidden font-mono text-[11px] text-muted-foreground sm:inline">{cleanSiteUrl}</span>
                </DialogHeader>

                <div onClickCapture={(e) => e.preventDefault()} className="bg-canvas">
                    <div className="[&>header]:static">
                        <StorefrontHeader brandName={brandName} ctaLabel={headerCtaLabel} ctaHref={headerCtaHref} navLinks={headerLinks} />
                    </div>

                    <HeroSection
                        brandName={brandName}
                        title={heroTitle}
                        subtitle={heroSubtitle}
                        primaryCtaLabel={primaryLabel}
                        primaryCtaHref={primaryHref}
                        secondaryCtaLabel={secondaryLabel}
                        secondaryCtaHref={secondaryHref}
                        productCount={activeProductsCount}
                        categories={heroCategories}
                    />

                    <StorefrontFooter
                        brandName={brandName}
                        footerText={footerText}
                        contactEmail={contactEmail}
                        footerNotice={footerNotice}
                        catalogLinks={footerCatalogLinks}
                        quickLinks={footerQuickLinks}
                    />
                </div>
            </DialogContent>
        </Dialog>
    );
}
