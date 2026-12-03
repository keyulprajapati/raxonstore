import { ProductCard, type ProductCardData } from '@/components/storefront/product-card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Link } from '@inertiajs/react';
import { ArrowRight, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { useMemo, useState } from 'react';

export interface ExplorerProduct extends ProductCardData {
    sku?: string | null;
    seoKeywords?: string;
    clickCount: number;
    sortOrder: number;
    createdAt: string;
}

export interface ExplorerCategory {
    id: string;
    name: string;
    slug: string;
    count: number;
}

interface StorefrontCatalogExplorerProps {
    products: ExplorerProduct[];
    categories: ExplorerCategory[];
    basePath: '/' | '/products';
    initialQuery?: string;
    initialCategory?: string;
    initialMarketplace?: 'ALL' | 'AMAZON' | 'FLIPKART';
    initialFeaturedOnly?: boolean;
    initialSort?: 'default' | 'newest' | 'popular' | 'name_asc' | 'name_desc';
    maxUnfilteredItems?: number;
}

export function StorefrontCatalogExplorer({
    products,
    categories,
    basePath,
    initialQuery = '',
    initialCategory = '',
    initialMarketplace = 'ALL',
    initialFeaturedOnly = false,
    initialSort = 'default',
    maxUnfilteredItems = 0,
}: StorefrontCatalogExplorerProps) {
    const [query, setQuery] = useState(initialQuery);
    const [categorySlug, setCategorySlug] = useState(initialCategory);
    const [marketplace, setMarketplace] = useState<'ALL' | 'AMAZON' | 'FLIPKART'>(initialMarketplace);
    const [featuredOnly, setFeaturedOnly] = useState(initialFeaturedOnly);
    const [sortBy, setSortBy] = useState<'default' | 'newest' | 'popular' | 'name_asc' | 'name_desc'>(initialSort);

    const hasInitialAdvanced = initialMarketplace !== 'ALL' || initialFeaturedOnly || initialSort !== 'default';
    const [showAdvanced, setShowAdvanced] = useState(hasInitialAdvanced);

    function syncUrl(next: { q: string; category: string; marketplace: 'ALL' | 'AMAZON' | 'FLIPKART'; featured: boolean; sort: string }) {
        if (typeof window === 'undefined') return;
        const params = new URLSearchParams();
        if (next.q.trim()) params.set('q', next.q.trim());
        if (next.category) params.set('category', next.category);
        if (next.marketplace !== 'ALL') params.set('marketplace', next.marketplace.toLowerCase());
        if (next.featured) params.set('featured', '1');
        if (next.sort !== 'default') params.set('sort', next.sort);

        const qs = params.toString();
        const target = qs ? `${basePath}?${qs}` : basePath;
        window.history.replaceState(null, '', target);
    }

    function updateFilters(
        patch: Partial<{
            q: string;
            category: string;
            marketplace: 'ALL' | 'AMAZON' | 'FLIPKART';
            featured: boolean;
            sort: 'default' | 'newest' | 'popular' | 'name_asc' | 'name_desc';
        }>,
    ) {
        const next = {
            q: patch.q ?? query,
            category: patch.category ?? categorySlug,
            marketplace: patch.marketplace ?? marketplace,
            featured: patch.featured ?? featuredOnly,
            sort: patch.sort ?? sortBy,
        };

        if (patch.q !== undefined) setQuery(patch.q);
        if (patch.category !== undefined) setCategorySlug(patch.category);
        if (patch.marketplace !== undefined) setMarketplace(patch.marketplace);
        if (patch.featured !== undefined) setFeaturedOnly(patch.featured);
        if (patch.sort !== undefined) setSortBy(patch.sort);

        syncUrl(next);
    }

    function resetAll() {
        updateFilters({
            q: '',
            category: '',
            marketplace: 'ALL',
            featured: false,
            sort: 'default',
        });
    }

    const filteredProducts = useMemo(() => {
        const qLower = query.trim().toLowerCase();

        const list = products.filter((item) => {
            if (categorySlug && item.category?.slug !== categorySlug) return false;
            if (featuredOnly && !item.isFeatured) return false;
            if (marketplace === 'AMAZON' && !item.amazonUrl?.trim()) return false;
            if (marketplace === 'FLIPKART' && !item.flipkartUrl?.trim()) return false;
            if (qLower) {
                const haystack = [item.name, item.shortDescription, item.slug, item.sku || '', item.seoKeywords || '', item.category?.name || '']
                    .join(' ')
                    .toLowerCase();
                if (!haystack.includes(qLower)) return false;
            }
            return true;
        });

        return [...list].sort((a, b) => {
            switch (sortBy) {
                case 'newest':
                    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
                case 'popular':
                    return b.clickCount - a.clickCount || a.sortOrder - b.sortOrder;
                case 'name_asc':
                    return a.name.localeCompare(b.name);
                case 'name_desc':
                    return b.name.localeCompare(a.name);
                default:
                    return a.sortOrder - b.sortOrder;
            }
        });
    }, [products, query, categorySlug, marketplace, featuredOnly, sortBy]);

    const advancedCount = (marketplace !== 'ALL' ? 1 : 0) + (featuredOnly ? 1 : 0) + (sortBy !== 'default' ? 1 : 0);
    const hasAnyFilter = Boolean(query.trim()) || Boolean(categorySlug) || advancedCount > 0;
    const isTruncated = !hasAnyFilter && maxUnfilteredItems > 0 && filteredProducts.length > maxUnfilteredItems;
    const visibleProducts = isTruncated ? filteredProducts.slice(0, maxUnfilteredItems) : filteredProducts;

    return (
        <div className="space-y-4">
            {/* Category filter chips */}
            <div role="group" aria-label="Filter products by category" className="flex flex-wrap gap-2">
                <button
                    type="button"
                    aria-pressed={!categorySlug}
                    onClick={() => updateFilters({ category: '' })}
                    className="border-forest/30 text-forest hover:border-forest hover:bg-accent/50 aria-pressed:border-forest aria-pressed:bg-forest min-h-10 min-w-10 rounded-full border bg-white px-3.5 text-xs font-semibold transition-all aria-pressed:text-white aria-pressed:shadow-xs"
                >
                    All ({products.length})
                </button>
                {categories.map((cat) => {
                    const active = categorySlug === cat.slug;
                    return (
                        <button
                            key={cat.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => updateFilters({ category: active ? '' : cat.slug })}
                            className="border-line text-charcoal hover:border-forest hover:text-forest aria-pressed:border-forest aria-pressed:bg-forest min-h-10 min-w-10 rounded-full border bg-white px-3.5 text-xs font-semibold transition-all aria-pressed:text-white aria-pressed:shadow-xs"
                        >
                            {cat.name}
                        </button>
                    );
                })}
            </div>

            {/* Search & Refine Toolbar */}
            <div className="border-line bg-card-soft/90 space-y-3 rounded-2xl border p-3.5 shadow-[var(--shadow-card)]">
                <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative flex-1 sm:max-w-sm">
                        <Search className="text-muted pointer-events-none absolute top-3 left-3 size-4" />
                        <Input
                            value={query}
                            onChange={(e) => updateFilters({ q: e.target.value })}
                            placeholder="Search products, keywords, SKU..."
                            aria-label="Search products"
                            className="min-h-10 bg-white pr-9 pl-9 text-sm"
                        />
                        {query ? (
                            <button
                                type="button"
                                onClick={() => updateFilters({ q: '' })}
                                aria-label="Clear search"
                                className="text-muted hover:text-forest absolute top-3 right-3"
                            >
                                <X className="size-4" />
                            </button>
                        ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowAdvanced((prev) => !prev)}
                            aria-expanded={showAdvanced}
                            className={`inline-flex min-h-10 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold tracking-wide uppercase transition-colors ${
                                showAdvanced || advancedCount > 0
                                    ? 'border-forest bg-forest text-white'
                                    : 'border-line text-forest hover:border-forest bg-white'
                            }`}
                        >
                            <SlidersHorizontal className="size-3.5" />
                            <span>Filter</span>
                            {advancedCount > 0 ? (
                                <span className="bg-cream text-forest ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-bold">{advancedCount}</span>
                            ) : null}
                        </button>

                        {hasAnyFilter ? (
                            <button
                                type="button"
                                onClick={resetAll}
                                className="text-muted hover:text-forest inline-flex min-h-10 items-center gap-1 rounded-md px-2.5 text-xs font-medium"
                            >
                                <RotateCcw className="size-3.5" />
                                Reset
                            </button>
                        ) : null}

                        <p role="status" aria-live="polite" className="text-muted ml-auto text-xs font-medium tabular-nums sm:ml-2">
                            Showing {visibleProducts.length} of {filteredProducts.length} items
                        </p>
                    </div>
                </div>

                {showAdvanced ? (
                    <div className="border-line grid gap-3 border-t pt-3 sm:grid-cols-3">
                        <div className="space-y-1">
                            <span className="text-muted text-xs font-medium">Marketplace Availability</span>
                            <Select value={marketplace} onValueChange={(val) => updateFilters({ marketplace: val as 'ALL' | 'AMAZON' | 'FLIPKART' })}>
                                <SelectTrigger className="min-h-10 w-full bg-white text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="ALL">All Marketplaces</SelectItem>
                                    <SelectItem value="AMAZON">Available on Amazon</SelectItem>
                                    <SelectItem value="FLIPKART">Available on Flipkart</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1">
                            <span className="text-muted text-xs font-medium">Sort Order</span>
                            <Select
                                value={sortBy}
                                onValueChange={(val) => updateFilters({ sort: val as NonNullable<StorefrontCatalogExplorerProps['initialSort']> })}
                            >
                                <SelectTrigger className="min-h-10 w-full bg-white text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="default">Recommended</SelectItem>
                                    <SelectItem value="newest">Newest First</SelectItem>
                                    <SelectItem value="popular">Most Popular</SelectItem>
                                    <SelectItem value="name_asc">Name: A to Z</SelectItem>
                                    <SelectItem value="name_desc">Name: Z to A</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex items-end">
                            <div className="border-line flex min-h-10 w-full items-center justify-between rounded-md border bg-white px-3">
                                <span className="text-charcoal text-sm font-medium">Featured Only</span>
                                <Switch checked={featuredOnly} onCheckedChange={(checked) => updateFilters({ featured: checked })} />
                            </div>
                        </div>
                    </div>
                ) : null}
            </div>

            {filteredProducts.length === 0 ? (
                <div className="bg-cream-deep text-muted rounded-xl p-8 text-center">
                    <h3 className="font-display text-forest text-xl font-bold">No matching products found</h3>
                    <p className="mt-1 text-sm">Try adjusting your search keywords, category, or filter options.</p>
                    <button type="button" onClick={resetAll} className="btn btn-outline mt-4 min-h-10 px-4 text-xs uppercase">
                        Reset All Filters
                    </button>
                </div>
            ) : (
                <>
                    <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
                        {visibleProducts.map((product) => (
                            <li key={product.id} className="reveal">
                                <ProductCard product={product} />
                            </li>
                        ))}
                    </ul>

                    {isTruncated ? (
                        <div className="flex justify-center pt-2">
                            <Link href="/products" className="btn btn-leaf group min-h-11 px-6">
                                View all {products.length} products
                                <ArrowRight aria-hidden="true" strokeWidth={2} className="size-4 transition-transform group-hover:translate-x-1" />
                            </Link>
                        </div>
                    ) : null}
                </>
            )}
        </div>
    );
}
