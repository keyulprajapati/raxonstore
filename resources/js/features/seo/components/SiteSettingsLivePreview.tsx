import { ArrowRight, Eye, Globe, Layers, Maximize2, ShieldCheck, Star, Truck, Wrench } from 'lucide-react';
import { useState } from 'react';
import { RadiantLogo } from '@/components/brand/radiant-logo';
import type { HomeCategoryTile } from '@/components/storefront/category-tiles';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { optimizeImageUrl } from '@/lib/images';
import { DEFAULT_FOOTER_CATALOG_LINKS, DEFAULT_FOOTER_QUICK_LINKS, DEFAULT_HEADER_NAV_LINKS, parseNavLinks } from '@/lib/seo';
import type { SettingsSectionKey, SiteSettingsFormValues } from '../types';
import { SettingsFullWidthPreviewDialog } from './SettingsFullWidthPreviewDialog';

const SECTION_LABEL_MAP: Record<SettingsSectionKey, string> = {
    header: 'Header & Brand',
    hero: 'Homepage Hero',
    footer: 'Footer & Links',
    seo: 'Google SERP',
    robots: 'Robots.txt',
};

function splitHeroHeadline(title: string): string[] {
    const trimmed = title.trim();
    if (!trimmed) return ['Smart.', 'Space-Saving.', 'Essentials.'];
    if (trimmed.includes('|')) {
        return trimmed
            .split('|')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 3);
    }
    const words = trimmed.split(/\s+/);
    if (words.length <= 3) return words;
    const chunk = Math.ceil(words.length / 3);
    const lines: string[] = [];
    for (let i = 0; i < words.length; i += chunk) {
        lines.push(words.slice(i, i + chunk).join(' '));
    }
    return lines.slice(0, 3);
}

export function SiteSettingsLivePreview({
    values,
    activeSection = 'header',
    heroCategories = [],
    activeProductsCount = 0,
}: {
    values: SiteSettingsFormValues;
    activeSection?: SettingsSectionKey;
    heroCategories?: HomeCategoryTile[];
    activeProductsCount?: number;
}) {
    const [fullWidthOpen, setFullWidthOpen] = useState(false);

    const brandName = values.brand_name?.trim() || 'Radiant';
    const tagline = values.tagline?.trim() || 'Thoughtful Household & Workspace Essentials';
    const headerCtaLabel = values.header_cta_label?.trim() || 'Explore Catalog';
    const headerCtaHref = values.header_cta_href?.trim() || '/products';
    const headerLinks = parseNavLinks(values.header_nav_links, DEFAULT_HEADER_NAV_LINKS);

    const heroTitle = values.hero_title?.trim() || 'Thoughtful | Study Tables & | Home Essentials';
    const heroLines = splitHeroHeadline(heroTitle);
    const heroSubtitle = values.hero_subtitle?.trim() || 'Explore portable laptop tables, storage racks, and home organizers.';
    const primaryLabel = values.hero_primary_cta_label?.trim() || 'Browse Collection';
    const primaryHref = values.hero_primary_cta_href?.trim() || '/products';
    const secondaryLabel = values.hero_secondary_cta_label?.trim() || '';
    const secondaryHref = values.hero_secondary_cta_href?.trim() || '';

    const footerText = values.footer_text?.trim() || 'Radiant Home & Workspace Essentials.';
    const footerNotice = values.footer_notice?.trim() || 'Direct marketplace redirect storefront — purchases complete on Amazon.';
    const contactEmail = values.contact_email?.trim() || 'support@radiant.in';
    const footerCatalogLinks = parseNavLinks(values.footer_catalog_links, DEFAULT_FOOTER_CATALOG_LINKS);
    const footerQuickLinks = parseNavLinks(values.footer_quick_links, DEFAULT_FOOTER_QUICK_LINKS);

    const cleanSiteUrl = (values.site_url || 'http://localhost:8000').replace(/\/+$/, '');
    const seoTitle = values.default_seo_title?.trim() || `${brandName} Official Store`;
    const seoDesc =
        values.default_seo_description?.trim() || 'Add a default meta description to preview how your storefront appears on search engines.';
    const ogImage = values.default_og_image?.trim() || '/images/raxon/school-stationery/adjustable-study-table-green.png';

    const robotsAllowAll = values.robots_allow_all ?? true;
    const disallowLines = (values.robots_disallow_paths || '')
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
    const robotsText = robotsAllowAll
        ? ['User-agent: *', 'Allow: /', ...disallowLines.map((p) => `Disallow: ${p}`), '', `Sitemap: ${cleanSiteUrl}/sitemap.xml`].join('\n')
        : ['User-agent: *', 'Disallow: /', '', `Sitemap: ${cleanSiteUrl}/sitemap.xml`].join('\n');

    const topHeroCategories = [...heroCategories]
        .filter((c) => c.count > 0)
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
        .slice(0, 6);
    const featuredHeroCat = topHeroCategories[0];

    return (
        <>
            <div className="overflow-hidden rounded-xl border border-border bg-white">
                <div className="flex items-center justify-between gap-2 border-b border-border bg-canvas px-5 py-3.5">
                    <div className="flex min-w-0 items-center gap-2">
                        <Eye className="h-4 w-4 shrink-0 text-primary" />
                        <span className="truncate font-heading text-xs font-semibold uppercase tracking-wider text-foreground">
                            {SECTION_LABEL_MAP[activeSection]} Preview
                        </span>
                        <Badge className="shrink-0 rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Live</Badge>
                    </div>

                    <Button type="button" variant="outline" size="sm" onClick={() => setFullWidthOpen(true)} className="h-8 shrink-0 bg-white px-3 text-xs">
                        <Maximize2 className="mr-1.5 h-3.5 w-3.5 text-primary" />
                        Full Page
                    </Button>
                </div>

                <div className="space-y-5 p-5">
                    {activeSection === 'header' ? (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="font-medium text-muted-foreground">Desktop Navbar ({headerLinks.length} links)</span>
                                    <span className="text-[11px] text-muted-foreground">Includes Announcement &amp; Mega-Menus</span>
                                </div>
                                <div
                                    onClickCapture={(e) => e.preventDefault()}
                                    className="overflow-x-auto rounded-lg border border-border bg-white [&>header]:static [&>header]:min-w-[480px] [&_nav]:flex"
                                >
                                    <StorefrontHeader
                                        brandName={brandName}
                                        ctaLabel={headerCtaLabel}
                                        ctaHref={headerCtaHref}
                                        navLinks={headerLinks}
                                        showAnnouncement
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3 text-xs">
                                <RadiantLogo brandName={brandName} size="sm" />
                                <span className="truncate text-muted-foreground">{tagline}</span>
                            </div>
                        </div>
                    ) : null}

                    {activeSection === 'hero' ? (
                        <div className="space-y-4">
                            <div className="grid gap-4 rounded-xl border border-border bg-[#f9f8f3] p-4 sm:grid-cols-12 sm:items-center">
                                <div className="space-y-3 sm:col-span-7">
                                    <h3 className="font-display text-lg leading-[1.08] font-extrabold uppercase text-forest">
                                        {heroLines.map((line, i) => (
                                            <span key={i} className="block">
                                                {line}
                                            </span>
                                        ))}
                                    </h3>
                                    <p className="line-clamp-3 text-xs leading-relaxed text-charcoal/85">{heroSubtitle}</p>
                                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                        <span className="inline-flex h-8 items-center gap-1 rounded-full bg-forest px-3 text-[11px] font-semibold text-white">
                                            {primaryLabel}
                                            <ArrowRight className="h-3 w-3" />
                                        </span>
                                        {secondaryHref ? (
                                            <span className="inline-flex h-8 items-center rounded-full border border-forest/30 bg-white px-3 text-[11px] font-semibold text-forest">
                                                {secondaryLabel || 'Learn More'}
                                            </span>
                                        ) : null}
                                    </div>
                                    <div className="flex items-center gap-3 pt-1 text-[10px] text-muted-foreground">
                                        <span className="inline-flex items-center gap-1">
                                            <Layers className="h-3 w-3 text-forest" /> Space Saving
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Wrench className="h-3 w-3 text-forest" /> Easy DIY
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <ShieldCheck className="h-3 w-3 text-forest" /> Sturdy
                                        </span>
                                        <span className="inline-flex items-center gap-1">
                                            <Truck className="h-3 w-3 text-forest" /> Fast Delivery
                                        </span>
                                    </div>
                                    <div className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-2.5 py-1 text-[10px] text-charcoal">
                                        <Star className="h-3 w-3 fill-[#8a6a10] text-[#8a6a10]" />
                                        <span className="font-bold text-forest">4.8/5</span>
                                        <span className="text-muted-foreground">
                                            {activeProductsCount > 0 ? `${activeProductsCount} verified essentials on Amazon` : 'Verified on Amazon'}
                                        </span>
                                    </div>
                                </div>

                                <div className="space-y-2 sm:col-span-5">
                                    <div className="card-media relative aspect-square overflow-hidden rounded-xl border border-border bg-white p-3 shadow-xs">
                                        {featuredHeroCat?.imageUrl ? (
                                            <img
                                                src={optimizeImageUrl(featuredHeroCat.imageUrl, 450)}
                                                alt={featuredHeroCat.name}
                                                className="h-full w-full object-contain pb-8 mix-blend-multiply"
                                            />
                                        ) : (
                                            <img src="/images/hero-workspace.jpg" alt="Hero preview" className="h-full w-full rounded object-cover" />
                                        )}
                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-charcoal/85 via-charcoal/35 to-transparent p-2.5 text-white">
                                            <p className="truncate text-[10px] text-white/80">
                                                {featuredHeroCat ? `${featuredHeroCat.count} Products Available` : 'Catalog Showcase'}
                                            </p>
                                            <p className="truncate font-display text-xs font-bold">
                                                {featuredHeroCat?.name || 'All Products'}
                                            </p>
                                        </div>
                                    </div>
                                    {topHeroCategories.length > 0 ? (
                                        <div className="flex flex-wrap gap-1">
                                            {topHeroCategories.map((cat, idx) => (
                                                <span
                                                    key={cat.id}
                                                    className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                        idx === 0 ? 'bg-forest text-white' : 'border border-border bg-white text-charcoal'
                                                    }`}
                                                >
                                                    {cat.name}
                                                </span>
                                            ))}
                                        </div>
                                    ) : null}
                                </div>
                            </div>

                            <p className="truncate font-mono text-[11px] text-muted-foreground">
                                Primary: {primaryHref}
                                {secondaryHref ? ` • Secondary: ${secondaryHref}` : ''}
                            </p>
                        </div>
                    ) : null}

                    {activeSection === 'footer' ? (
                        <div className="space-y-4">
                            <div
                                onClickCapture={(e) => e.preventDefault()}
                                className="overflow-x-auto rounded-lg border border-border bg-white [&>footer]:min-w-[520px] [&_footer>div]:py-5"
                            >
                                <StorefrontFooter
                                    brandName={brandName}
                                    footerText={footerText}
                                    contactEmail={contactEmail}
                                    footerNotice={footerNotice}
                                    catalogLinks={footerCatalogLinks}
                                    quickLinks={footerQuickLinks}
                                />
                            </div>
                            <div className="space-y-1 rounded-lg border border-border bg-canvas px-4 py-3 text-xs">
                                <p className="text-muted-foreground">
                                    Links:{' '}
                                    <span className="font-medium text-foreground">
                                        {footerCatalogLinks.length} Shop Links • {footerQuickLinks.length} Quick Links
                                    </span>
                                </p>
                            </div>
                        </div>
                    ) : null}

                    {activeSection === 'seo' ? (
                        <div className="space-y-4">
                            <div className="space-y-1.5 rounded-lg border border-border bg-white p-4">
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <Globe className="h-3.5 w-3.5 text-primary" />
                                    <span className="truncate">{cleanSiteUrl}</span>
                                </div>
                                <p className="line-clamp-2 text-[16px] leading-snug font-medium text-[#1a0dab]">{seoTitle}</p>
                                <p className="line-clamp-3 text-xs leading-relaxed text-[#4d5156]">{seoDesc}</p>
                            </div>
                            <div className="flex items-center gap-3 rounded-lg border border-border bg-canvas p-3">
                                <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded border border-border bg-white">
                                    <img src={ogImage} alt="Default OG preview" className="h-full w-full object-contain p-1" />
                                </div>
                                <div className="min-w-0 flex-1 text-xs">
                                    <p className="font-medium text-foreground">Default Social OG Image</p>
                                    <p className="truncate text-muted-foreground">{ogImage.split('/').pop()}</p>
                                </div>
                            </div>
                            <div className="space-y-2 rounded-lg border border-border bg-canvas p-3.5 text-xs">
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
                        <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs">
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
                            <pre className="max-h-60 overflow-auto rounded-lg border border-border bg-canvas p-3.5 font-mono text-xs leading-relaxed text-foreground">
                                {robotsText}
                            </pre>
                            <p className="text-xs text-muted-foreground">
                                Served dynamically at <code>{cleanSiteUrl}/robots.txt</code>.
                            </p>
                        </div>
                    ) : null}

                    <Button type="button" variant="outline" onClick={() => setFullWidthOpen(true)} className="h-10 w-full text-sm">
                        <Maximize2 className="mr-2 h-4 w-4 text-primary" />
                        Open Full-Width Storefront Preview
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
                    heroTitle={heroTitle}
                    heroSubtitle={heroSubtitle}
                    primaryLabel={primaryLabel}
                    primaryHref={primaryHref}
                    secondaryLabel={secondaryLabel}
                    secondaryHref={secondaryHref}
                    heroCategories={heroCategories}
                    activeProductsCount={activeProductsCount}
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
