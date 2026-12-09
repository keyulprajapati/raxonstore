import { BrandStorySection, PurposeHighlightsSection } from '@/components/storefront/brand-story-section';
import { CategoryTilesSection, type HomeCategoryTile } from '@/components/storefront/category-tiles';
import { FaqSection } from '@/components/storefront/faq-section';
import { HeroSection } from '@/components/storefront/hero-section';
import { ArrowLink, SectionHeading } from '@/components/storefront/sections-shared';
import { SeoHead } from '@/components/storefront/seo-head';
import { StorefrontCatalogExplorer, type CatalogFilterState, type ExplorerProduct } from '@/features/catalog';
import { StorefrontLayout } from '@/layouts/StorefrontLayout';
import { storefrontRoutes } from '@/lib/routes';
import type { SeoMetadata } from '@/types';

interface HomeProps {
    seo: SeoMetadata;
    settings: {
        brandName: string;
        heroBadge: string;
        heroTitle: string;
        heroSubtitle: string;
        heroImageUrl: string;
        heroPrimaryCtaLabel: string;
        heroPrimaryCtaHref: string;
        heroSecondaryCtaLabel: string;
        heroSecondaryCtaHref: string;
        siteUrl: string;
        contactEmail: string;
        defaultOgImage: string;
    };
    categories: HomeCategoryTile[];
    products: ExplorerProduct[];
    initialFilters: CatalogFilterState;
}

export default function Home({ seo, settings, categories, products, initialFilters }: HomeProps) {
    const jsonLd = [
        {
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: settings.brandName,
            url: settings.siteUrl,
            email: settings.contactEmail,
            logo: settings.defaultOgImage,
        },
        {
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: settings.brandName,
            url: settings.siteUrl,
        },
    ];

    return (
        <StorefrontLayout>
            <SeoHead seo={seo} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <HeroSection
                brandName={settings.brandName}
                badge={settings.heroBadge}
                title={settings.heroTitle}
                subtitle={settings.heroSubtitle}
                imageUrl={settings.heroImageUrl}
                primaryCtaLabel={settings.heroPrimaryCtaLabel}
                primaryCtaHref={settings.heroPrimaryCtaHref}
                secondaryCtaLabel={settings.heroSecondaryCtaLabel}
                secondaryCtaHref={settings.heroSecondaryCtaHref}
                productCount={products.length}
                categories={categories}
            />

            <CategoryTilesSection categories={categories} />

            <section id="catalog" aria-labelledby="home-products-title" className="bg-cream py-8 md:py-10">
                <div className="container-lf">
                    <SectionHeading
                        id="home-products-title"
                        heading="Our Products"
                        intro="Discover our thoughtfully crafted range for your home, study, and workspace."
                        aside={<ArrowLink link={{ label: 'View all products', href: storefrontRoutes.products() }} className="self-start md:self-end" />}
                    />

                    <StorefrontCatalogExplorer
                        products={products}
                        categories={categories}
                        basePath="/"
                        initialQuery={initialFilters.q}
                        initialCategory={initialFilters.category}
                        initialMarketplace={initialFilters.marketplace}
                        initialFeaturedOnly={initialFilters.featured}
                        initialSort={initialFilters.sort}
                        maxUnfilteredItems={10}
                    />
                </div>
            </section>

            <PurposeHighlightsSection />
            <BrandStorySection brandName={settings.brandName} />
            <FaqSection brandName={settings.brandName} />
        </StorefrontLayout>
    );
}
