import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import { useRef } from 'react';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { ProductCard } from '@/components/storefront/product-card';
import { storefrontRoutes } from '@/lib/routes';
import { useCatalogExplorer } from '../hooks/useCatalogExplorer';
import type { CatalogMarketplaceFilter, CatalogSortOption, ExplorerCategory, ExplorerProduct } from '../types';
import { CatalogCategoryChips } from './CatalogCategoryChips';
import { CatalogFilterBar } from './CatalogFilterBar';
import { CatalogPagination } from './CatalogPagination';

interface StorefrontCatalogExplorerProps {
    products: ExplorerProduct[];
    categories: ExplorerCategory[];
    basePath: '/' | '/products';
    initialQuery?: string;
    initialCategory?: string;
    initialMarketplace?: CatalogMarketplaceFilter;
    initialFeaturedOnly?: boolean;
    initialSort?: CatalogSortOption;
    maxUnfilteredItems?: number;
    pageSize?: number;
}

export function StorefrontCatalogExplorer(props: StorefrontCatalogExplorerProps) {
    const explorerRef = useRef<HTMLDivElement>(null);
    const {
        query,
        categorySlug,
        marketplace,
        featuredOnly,
        sortBy,
        showAdvanced,
        setShowAdvanced,
        advancedCount,
        hasAnyFilter,
        isTruncated,
        filteredProducts,
        visibleProducts,
        currentPage,
        totalPages,
        pageSize,
        setPage,
        updateFilters,
        resetAll,
    } = useCatalogExplorer(props);

    const handlePageChange = (nextPage: number) => {
        setPage(nextPage);
        explorerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div ref={explorerRef} className="scroll-mt-24 space-y-4">
            <AnimateOnScroll delayMs={40} className="space-y-4">
                <CatalogCategoryChips
                    categories={props.categories}
                    totalCount={props.products.length}
                    activeSlug={categorySlug}
                    onSelect={(slug) => updateFilters({ category: slug })}
                />

                <CatalogFilterBar
                    query={query}
                    categorySlug={categorySlug}
                    categories={props.categories}
                    totalCount={props.products.length}
                    marketplace={marketplace}
                    featuredOnly={featuredOnly}
                    sortBy={sortBy}
                    showAdvanced={showAdvanced}
                    advancedCount={advancedCount}
                    hasAnyFilter={hasAnyFilter}
                    visibleCount={visibleProducts.length}
                    filteredCount={filteredProducts.length}
                    onToggleAdvanced={() => setShowAdvanced((prev) => !prev)}
                    onUpdateFilters={updateFilters}
                    onResetAll={resetAll}
                />
            </AnimateOnScroll>

            {filteredProducts.length === 0 ? (
                <AnimateOnScroll variant="fade-in" className="bg-cream-deep rounded-xl p-8 text-center text-muted">
                    <h3 className="font-display text-lg font-bold text-forest">No matching products found</h3>
                    <p className="mt-1 text-xs">Try adjusting your search keywords, category, or filter options.</p>
                    <button type="button" onClick={resetAll} className="btn btn-outline mt-3 min-h-8 px-3 text-[11px] uppercase">
                        Reset All Filters
                    </button>
                </AnimateOnScroll>
            ) : (
                <>
                    <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                        {visibleProducts.map((product, idx) => (
                            <li key={product.id} className="h-full">
                                <AnimateOnScroll variant="scale-up" delayMs={(idx % 5) * 45} className="h-full">
                                    <ProductCard product={product} />
                                </AnimateOnScroll>
                            </li>
                        ))}
                    </ul>

                    {pageSize > 0 && !isTruncated ? (
                        <CatalogPagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            totalItems={filteredProducts.length}
                            pageSize={pageSize}
                            onPageChange={handlePageChange}
                        />
                    ) : null}

                    {isTruncated ? (
                        <AnimateOnScroll delayMs={80} className="flex justify-center pt-2">
                            <Link href={storefrontRoutes.products()} className="btn btn-leaf group min-h-9 px-4 text-xs">
                                View all {props.products.length} products
                                <ArrowRight aria-hidden="true" strokeWidth={2} className="size-3.5 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </AnimateOnScroll>
                    ) : null}
                </>
            )}
        </div>
    );
}
