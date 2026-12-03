import { CtaBannerSection } from '@/components/storefront/cta-banner';
import { SectionHeading } from '@/components/storefront/sections-shared';
import { SeoHead } from '@/components/storefront/seo-head';
import { StorefrontCatalogExplorer, type CatalogFilterState, type ExplorerCategory, type ExplorerProduct } from '@/features/catalog';
import { StorefrontLayout } from '@/layouts/StorefrontLayout';
import { storefrontRoutes } from '@/lib/routes';
import type { SeoMetadata } from '@/types';

interface ProductsProps {
    seo: SeoMetadata;
    heroHeadline: string;
    heroBody: string;
    categories: ExplorerCategory[];
    products: ExplorerProduct[];
    initialFilters: CatalogFilterState;
}

export default function Products({ seo, heroHeadline, heroBody, categories, products, initialFilters }: ProductsProps) {
    return (
        <StorefrontLayout>
            <SeoHead seo={seo} />

            <section aria-labelledby="products-page-title" className="bg-cream py-8 md:py-10">
                <div className="container-lf space-y-5">
                    <SectionHeading
                        id="products-page-title"
                        as="h1"
                        immediate
                        heading={heroHeadline || 'Our Products'}
                        intro={heroBody || 'Discover our thoughtfully crafted range for your everyday home and workspace.'}
                    />

                    <StorefrontCatalogExplorer
                        products={products}
                        categories={categories}
                        basePath="/products"
                        initialQuery={initialFilters.q}
                        initialCategory={initialFilters.category}
                        initialMarketplace={initialFilters.marketplace}
                        initialFeaturedOnly={initialFilters.featured}
                        initialSort={initialFilters.sort}
                        pageSize={15}
                    />
                </div>
            </section>

            <CtaBannerSection
                heading="Built for compact spaces and everyday comfort"
                text="Learn how our space-saving tables, foldable desks, and wall organizers are engineered for Indian homes."
                cta={{ label: 'Our story', href: storefrontRoutes.about() }}
                background="forest"
            />
        </StorefrontLayout>
    );
}
