import { ArrowRight, Eye, Globe, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { RadiantLogo } from '@/components/brand/radiant-logo';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { DEFAULT_FOOTER_CATALOG_LINKS, DEFAULT_FOOTER_QUICK_LINKS, DEFAULT_HEADER_NAV_LINKS, parseNavLinks } from '@/lib/seo';
import type { SettingsSectionKey, SiteSettingsFormValues } from '../types';
import { SettingsFullWidthPreviewDialog } from './SettingsFullWidthPreviewDialog';

const SECTION_LABEL_MAP: Record<SettingsSectionKey, string> = {
    header: 'Header (Navbar)',
    hero: 'Hero',
    footer: 'Footer',
    seo: 'Google SERP',
    robots: 'Robots.txt',
};

export function SiteSettingsLivePreview({
    values,
    activeSection = 'header',
}: {
    values: SiteSettingsFormValues;
    activeSection?: SettingsSectionKey;
}) {
    const [fullWidthOpen, setFullWidthOpen] = useState(false);

    const brandName = values.brand_name?.trim() || 'Radiant';
    const tagline = values.tagline?.trim() || 'Thoughtful Household & Workspace Essentials';
    const headerCtaLabel = values.header_cta_label?.trim() || 'Explore Catalog';
    const headerCtaHref = values.header_cta_href?.trim() || '/products';
    const headerLinks = parseNavLinks(values.header_nav_links, DEFAULT_HEADER_NAV_LINKS);

    const heroBadge = values.hero_badge?.trim() || 'Official Storefront';
    const heroTitle = values.hero_title?.trim() || 'Space-Saving Home & Study Essentials';
    const heroSubtitle = values.hero_subtitle?.trim() || 'Explore portable laptop tables, wall-mounted desks, and floating wall shelves.';
    const heroImageUrl = values.hero_image_url?.trim() || '/images/hero-workspace.jpg';
    const primaryLabel = values.hero_primary_cta_label?.trim() || 'Explore Products';
    const primaryHref = values.hero_primary_cta_href?.trim() || '/products';
    const secondaryLabel = values.hero_secondary_cta_label?.trim() || '';
    const secondaryHref = values.hero_secondary_cta_href?.trim() || '';

    const footerText = values.footer_text?.trim() || 'Radiant Home & Workspace Essentials.';
    const footerNotice = values.footer_notice?.trim() || 'Direct marketplace redirect storefront — purchases complete on Amazon & Flipkart.';
    const contactEmail = values.contact_email?.trim() || 'support@radiant.in';
    const footerCatalogLinks = parseNavLinks(values.footer_catalog_links, DEFAULT_FOOTER_CATALOG_LINKS);
    const footerQuickLinks = parseNavLinks(values.footer_quick_links, DEFAULT_FOOTER_QUICK_LINKS);

    const cleanSiteUrl = (values.site_url || 'http://localhost:8000').replace(/\/+$/, '');
    const seoTitle = values.default_seo_title?.trim() || `${brandName} Official Store`;
    const seoDesc =
        values.default_seo_description?.trim() || 'Add a default meta description to preview how your storefront appears on search engines.';
    const ogImage = values.default_og_image?.trim() || '/images/raxon/school-stationery/adjustable-study-table-green.png';

    const robotsAllowAll = values.robots_allow_all ?? true;
    const disallowLines = (values.robots_disallow_paths || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const robotsText = robotsAllowAll
        ? ['User-agent: *', 'Allow: /', ...disallowLines.map((p) => `Disallow: ${p}`), '', `Sitemap: ${cleanSiteUrl}/sitemap.xml`].join('\n')
        : ['User-agent: *', 'Disallow: /', '', `Sitemap: ${cleanSiteUrl}/sitemap.xml`].join('\n');

    return (
        <>
            <div className="overflow-hidden rounded-lg border border-border bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-border bg-canvas px-4 py-2.5">
                    <div className="flex min-w-0 items-center gap-2">
                        <Eye className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate font-heading text-xs font-semibold uppercase tracking-wider text-foreground">
                            {SECTION_LABEL_MAP[activeSection]} Preview
                        </span>
                        <Badge className="shrink-0 rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Active Tab</Badge>
                    </div>

                    <Button type="button" variant="outline" size="sm" onClick={() => setFullWidthOpen(true)} className="h-7 shrink-0 bg-white px-2.5 text-[11px]">
                        <Maximize2 className="mr-1.5 h-3 w-3 text-primary" />
                        Full Page
                    </Button>
                </div>

                <div className="space-y-4 p-4">
                    {activeSection === 'header' ? (
                        <div className="space-y-3">
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-[11px]">
                                    <span className="font-medium text-muted-foreground">Desktop Navbar ({headerLinks.length} links)</span>
                                    <span className="font-mono text-[10px] text-muted-foreground">CTA → {headerCtaHref}</span>
                                </div>
                                <div
                                    onClickCapture={(e) => e.preventDefault()}
                                    className="overflow-x-auto rounded-md border border-border bg-white [&>header]:static [&>header]:min-w-[480px] [&_nav]:flex"
                                >
                                    <StorefrontHeader brandName={brandName} ctaLabel={headerCtaLabel} ctaHref={headerCtaHref} navLinks={headerLinks} showAnnouncement={false} />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <span className="block text-[11px] font-medium text-muted-foreground">Mobile Header</span>
                                <div className="mx-auto flex max-w-[300px] items-center justify-between rounded-md border border-border bg-white px-3.5 py-2.5">
                                    <RadiantLogo brandName={brandName} size="sm" />
                                    <Button type="button" size="sm" className="h-7 px-2.5 text-[11px]">
                                        {headerCtaLabel}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {activeSection === 'hero' ? (
                        <div className="relative space-y-3 rounded-md border border-border bg-canvas p-4">
                            <span aria-hidden="true" className="pointer-events-none absolute top-2 left-2 h-3 w-3 border-t-2 border-l-2 border-primary" />
                            <span aria-hidden="true" className="pointer-events-none absolute right-2 bottom-2 h-3 w-3 border-r-2 border-b-2 border-primary" />
                            <Badge className="rounded-full border border-primary/20 bg-accent px-2.5 py-0.5 text-[10px] text-accent-foreground">{heroBadge}</Badge>
                            <h3 className="font-heading text-base leading-snug font-semibold text-foreground">{heroTitle}</h3>
                            <p className="text-xs leading-relaxed text-muted-foreground">{heroSubtitle}</p>
                            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-md border border-border bg-white">
                                <img src={heroImageUrl} alt="Hero showcase preview" className="h-full w-full object-cover" />
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                <Button type="button" size="sm" className="h-7 text-[11px]">
                                    {primaryLabel}
                                    <ArrowRight className="ml-1 h-3 w-3" />
                                </Button>
                                {secondaryHref ? (
                                    <Button type="button" variant="outline" size="sm" className="h-7 bg-white text-[11px]">
                                        {secondaryLabel || 'Learn More'}
                                    </Button>
                                ) : null}
                            </div>
                            <p className="truncate font-mono text-[10px] text-muted-foreground">
                                Primary: {primaryHref}
                                {secondaryHref ? ` • Secondary: ${secondaryHref}` : ''}
                            </p>
                        </div>
                    ) : null}

                    {activeSection === 'footer' ? (
                        <div className="space-y-3">
                            <div onClickCapture={(e) => e.preventDefault()} className="overflow-x-auto rounded-md border border-border bg-white [&>footer]:min-w-[520px] [&_footer>div]:py-5">
                                <StorefrontFooter
                                    brandName={brandName}
                                    footerText={footerText}
                                    contactEmail={contactEmail}
                                    footerNotice={footerNotice}
                                    catalogLinks={footerCatalogLinks}
                                    quickLinks={footerQuickLinks}
                                />
                            </div>
                            <div className="space-y-0.5 rounded-md border border-border bg-canvas px-3 py-2 text-[11px]">
                                <p className="text-muted-foreground">
                                    Tagline: <span className="font-medium text-foreground">{tagline}</span>
                                </p>
                                <p className="text-muted-foreground">
                                    Links:{' '}
                                    <span className="font-medium text-foreground">
                                        {footerCatalogLinks.length} Catalog &amp; Pages • {footerQuickLinks.length} Quick Links
                                    </span>
                                </p>
                            </div>
                        </div>
                    ) : null}

                    {activeSection === 'seo' ? (
                        <div className="space-y-3">
                            <div className="space-y-1.5 rounded-md border border-border bg-white p-4">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Globe className="h-3.5 w-3.5 text-primary" />
                                    <span className="truncate">{cleanSiteUrl}</span>
                                </div>
                                <p className="line-clamp-2 text-[16px] leading-snug font-medium text-[#1a0dab]">{seoTitle}</p>
                                <p className="line-clamp-3 text-[12px] leading-relaxed text-[#4d5156]">{seoDesc}</p>
                            </div>
                            <div className="flex items-center gap-3 rounded-md border border-border bg-canvas p-2.5">
                                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded border border-border bg-white">
                                    <img src={ogImage} alt="Default OG preview" className="h-full w-full object-contain p-1" />
                                </div>
                                <div className="min-w-0 flex-1 text-[11px]">
                                    <p className="font-medium text-foreground">Default Social OG Image</p>
                                    <p className="truncate text-muted-foreground">{ogImage.split('/').pop()}</p>
                                </div>
                            </div>
                            <div className="space-y-1.5 rounded-md border border-border bg-canvas p-3 text-[11px]">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Default SEO Title</span>
                                    <span className={`font-medium tabular-nums ${seoTitle.length > 65 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                                        {seoTitle.length} / 60 chars recommended
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Meta Description</span>
                                    <span className={`font-medium tabular-nums ${seoDesc.length > 160 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                                        {seoDesc.length} / 160 chars recommended
                                    </span>
                                </div>
                            </div>
                        </div>
                    ) : null}

                    {activeSection === 'robots' ? (
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between text-[11px]">
                                <span className="font-medium text-muted-foreground">Generated /robots.txt</span>
                                <Badge
                                    className={
                                        robotsAllowAll
                                            ? 'rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]'
                                            : 'rounded-full bg-[#FEF2F2] text-[10px] text-[#B91C1C]'
                                    }
                                >
                                    {robotsAllowAll ? 'Indexing Allowed' : 'Disallow All'}
                                </Badge>
                            </div>
                            <pre className="max-h-56 overflow-auto rounded-md border border-border bg-canvas p-3 font-mono text-[11px] leading-relaxed text-foreground">
                                {robotsText}
                            </pre>
                            <p className="text-[11px] text-muted-foreground">
                                Served dynamically at <code>{cleanSiteUrl}/robots.txt</code>.
                            </p>
                        </div>
                    ) : null}

                    <Button type="button" variant="outline" size="sm" onClick={() => setFullWidthOpen(true)} className="h-8 w-full text-xs">
                        <Maximize2 className="mr-1.5 h-3.5 w-3.5 text-primary" />
                        Open Full-Width Storefront Preview (Header, Hero &amp; Footer)
                    </Button>
                </div>
            </div>

            {fullWidthOpen ? (
                <SettingsFullWidthPreviewDialog
                    open={fullWidthOpen}
                    onOpenChange={setFullWidthOpen}
                    cleanSiteUrl={cleanSiteUrl}
                    brandName={brandName}
                    headerCtaLabel={headerCtaLabel}
                    headerCtaHref={headerCtaHref}
                    headerLinks={headerLinks}
                    heroBadge={heroBadge}
                    heroTitle={heroTitle}
                    heroSubtitle={heroSubtitle}
                    heroImageUrl={heroImageUrl}
                    primaryLabel={primaryLabel}
                    secondaryLabel={secondaryLabel}
                    secondaryHref={secondaryHref}
                    footerText={footerText}
                    contactEmail={contactEmail}
                    footerNotice={footerNotice}
                    footerCatalogLinks={footerCatalogLinks}
                    footerQuickLinks={footerQuickLinks}
                />
            ) : null}
        </>
    );
}
