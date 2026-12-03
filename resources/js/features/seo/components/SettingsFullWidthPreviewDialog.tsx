import { ArrowRight, Eye } from 'lucide-react';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    heroImageUrl: string;
    primaryLabel: string;
    secondaryLabel: string;
    secondaryHref: string;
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
    heroBadge,
    heroTitle,
    heroSubtitle,
    heroImageUrl,
    primaryLabel,
    secondaryLabel,
    secondaryHref,
    footerText,
    contactEmail,
    footerNotice,
    footerCatalogLinks,
    footerQuickLinks,
}: SettingsFullWidthPreviewDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="w-[95vw] max-w-[1240px] sm:max-w-[1240px] max-h-[90vh] gap-0 overflow-y-auto p-0">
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

                    <section className="relative overflow-hidden border-b border-border bg-white px-6 py-12">
                        <div className="mx-auto grid max-w-[1160px] items-center gap-10 lg:grid-cols-12">
                            <div className="space-y-4 lg:col-span-6">
                                <Badge className="rounded-full border border-primary/20 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                                    {heroBadge}
                                </Badge>
                                <h2 className="font-heading text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{heroTitle}</h2>
                                <p className="text-[15px] leading-relaxed text-muted-foreground">{heroSubtitle}</p>
                                <div className="flex flex-wrap items-center gap-3 pt-1">
                                    <Button type="button" size="lg" className="h-10 px-5 text-[13px]">
                                        {primaryLabel}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                    {secondaryHref ? (
                                        <Button type="button" variant="outline" size="lg" className="h-10 px-5 text-[13px]">
                                            {secondaryLabel || 'Learn More'}
                                        </Button>
                                    ) : null}
                                </div>
                            </div>

                            <div className="lg:col-span-6">
                                <div className="relative rounded-xl border border-border bg-white p-3">
                                    <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px z-10 h-5 w-5 rounded-tl-xl border-t-2 border-l-2 border-primary" />
                                    <span aria-hidden="true" className="pointer-events-none absolute -right-px -bottom-px z-10 h-5 w-5 rounded-br-xl border-r-2 border-b-2 border-primary" />
                                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-canvas">
                                        <img src={heroImageUrl} alt="Hero workspace preview" className="h-full w-full object-cover" />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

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
