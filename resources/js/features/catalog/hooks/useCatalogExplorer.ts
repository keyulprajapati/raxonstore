import { router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';
import { buildExplorerUrl } from '../services/catalogService';
import type { CatalogFilterState, CatalogMarketplaceFilter, CatalogSortOption, ExplorerProduct } from '../types';

interface UseCatalogExplorerOptions {
    products: ExplorerProduct[];
    basePath: '/' | '/products';
    initialQuery?: string;
    initialCategory?: string;
    initialMarketplace?: CatalogMarketplaceFilter;
    initialFeaturedOnly?: boolean;
    initialSort?: CatalogSortOption;
    maxUnfilteredItems?: number;
    pageSize?: number;
}

function getInitialPageFromUrl(pageSize: number): number {
    if (pageSize <= 0 || typeof window === 'undefined') return 1;
    const raw = Number(new URLSearchParams(window.location.search).get('page') || '1');
    return Number.isFinite(raw) && raw >= 1 ? Math.floor(raw) : 1;
}

export function useCatalogExplorer({
    products,
    basePath,
    initialQuery = '',
    initialCategory = '',
    initialMarketplace = 'ALL',
    initialFeaturedOnly = false,
    initialSort = 'default',
    maxUnfilteredItems = 0,
    pageSize = 0,
}: UseCatalogExplorerOptions) {
    const [query, setQuery] = useState(initialQuery);
    const [categorySlug, setCategorySlug] = useState(initialCategory);
    const [marketplace, setMarketplace] = useState<CatalogMarketplaceFilter>(initialMarketplace);
    const [featuredOnly, setFeaturedOnly] = useState(initialFeaturedOnly);
    const [sortBy, setSortBy] = useState<CatalogSortOption>(initialSort);
    const [page, setPageState] = useState(() => getInitialPageFromUrl(pageSize));

    const hasInitialAdvanced = initialMarketplace !== 'ALL' || initialFeaturedOnly || initialSort !== 'default';
    const [showAdvanced, setShowAdvanced] = useState(hasInitialAdvanced);

    useEffect(() => {
        setQuery(initialQuery);
        setCategorySlug(initialCategory);
        setMarketplace(initialMarketplace);
        setFeaturedOnly(initialFeaturedOnly);
        setSortBy(initialSort);
        setShowAdvanced(initialMarketplace !== 'ALL' || initialFeaturedOnly || initialSort !== 'default');
        setPageState(getInitialPageFromUrl(pageSize));
    }, [initialQuery, initialCategory, initialMarketplace, initialFeaturedOnly, initialSort, pageSize]);

    useEffect(() => {
        if (typeof window === 'undefined') return;
        const removeListener = router.on('navigate', () => {
            setPageState(getInitialPageFromUrl(pageSize));
        });
        return () => removeListener();
    }, [pageSize]);

    const currentFilters = (): CatalogFilterState => ({
        q: query,
        category: categorySlug,
        marketplace,
        featured: featuredOnly,
        sort: sortBy,
    });

    const syncUrl = (filters: CatalogFilterState, nextPage: number) => {
        if (typeof window !== 'undefined') {
            window.history.replaceState(window.history.state, '', buildExplorerUrl(basePath, filters, pageSize > 0 ? nextPage : 1));
        }
    };

    const updateFilters = (patch: Partial<CatalogFilterState>) => {
        const next: CatalogFilterState = {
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

        setPageState(1);
        syncUrl(next, 1);
    };

    const resetAll = () => {
        updateFilters({
            q: '',
            category: '',
            marketplace: 'ALL',
            featured: false,
            sort: 'default',
        });
    };

    const filteredProducts = useMemo(() => {
        const qLower = query.trim().toLowerCase();

        const list = products.filter((item) => {
            if (categorySlug && item.category?.slug !== categorySlug) return false;
            if (featuredOnly && !item.isFeatured) return false;
            if (marketplace === 'AMAZON' && !item.amazonUrl?.trim()) return false;
            if (marketplace === 'FLIPKART' && !item.flipkartUrl?.trim()) return false;
            if (qLower) {
                const haystack = [
                    item.name,
                    item.shortDescription,
                    item.slug,
                    item.sku || '',
                    item.seoKeywords || '',
                    item.category?.name || '',
                ]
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

    const totalPages = pageSize > 0 && !isTruncated ? Math.max(1, Math.ceil(filteredProducts.length / pageSize)) : 1;
    const currentPage = Math.min(Math.max(1, page), totalPages);

    const setPage = (nextPage: number) => {
        const clamped = Math.min(Math.max(1, nextPage), totalPages);
        setPageState(clamped);
        syncUrl(currentFilters(), clamped);
    };

    const visibleProducts = useMemo(() => {
        if (isTruncated) {
            return filteredProducts.slice(0, maxUnfilteredItems);
        }
        if (pageSize > 0) {
            const startIndex = (currentPage - 1) * pageSize;
            return filteredProducts.slice(startIndex, startIndex + pageSize);
        }
        return filteredProducts;
    }, [filteredProducts, isTruncated, maxUnfilteredItems, pageSize, currentPage]);

    return {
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
    };
}
