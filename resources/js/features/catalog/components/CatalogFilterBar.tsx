import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { SearchableSelect } from '@/components/admin/searchable-select';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import type { CatalogFilterState, CatalogMarketplaceFilter, CatalogSortOption, ExplorerCategory } from '../types';

interface CatalogFilterBarProps {
    query: string;
    categorySlug: string;
    categories: ExplorerCategory[];
    totalCount: number;
    marketplace: CatalogMarketplaceFilter;
    featuredOnly: boolean;
    sortBy: CatalogSortOption;
    showAdvanced: boolean;
    advancedCount: number;
    hasAnyFilter: boolean;
    visibleCount: number;
    filteredCount: number;
    onToggleAdvanced: () => void;
    onUpdateFilters: (patch: Partial<CatalogFilterState>) => void;
    onResetAll: () => void;
}

export function CatalogFilterBar({
    query,
    categorySlug,
    categories,
    totalCount,
    marketplace,
    featuredOnly,
    sortBy,
    showAdvanced,
    advancedCount,
    hasAnyFilter,
    visibleCount,
    filteredCount,
    onToggleAdvanced,
    onUpdateFilters,
    onResetAll,
}: CatalogFilterBarProps) {
    const categoryOptions = [
        { value: '__ALL__', label: `All Categories (${totalCount})` },
        ...categories.map((cat) => ({
            value: cat.slug,
            label: `${cat.name} (${cat.count})`,
        })),
    ];
    return (
        <div className="border-line bg-card-soft space-y-3 rounded-[var(--radius-card)] border p-3">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-sm">
                    <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted" />
                    <Input
                        value={query}
                        onChange={(e) => onUpdateFilters({ q: e.target.value })}
                        placeholder="Search products, keywords, SKU..."
                        aria-label="Search products"
                        className="h-8 bg-white pr-8 pl-8 text-xs"
                    />
                    {query ? (
                        <button
                            type="button"
                            onClick={() => onUpdateFilters({ q: '' })}
                            aria-label="Clear search"
                            className="absolute top-2 right-2.5 text-muted hover:text-forest"
                        >
                            <X className="size-3.5" />
                        </button>
                    ) : null}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={onToggleAdvanced}
                        aria-expanded={showAdvanced}
                        className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-[11px] font-semibold uppercase tracking-wide transition-colors ${
                            showAdvanced || advancedCount > 0
                                ? 'border-forest bg-forest text-white'
                                : 'border-line bg-white text-forest hover:border-forest'
                        }`}
                    >
                        <SlidersHorizontal className="size-3" />
                        <span>Filter</span>
                        {advancedCount > 0 ? (
                            <span className="ml-1 rounded-full bg-cream px-1.5 py-0.5 text-[10px] font-bold text-forest">{advancedCount}</span>
                        ) : null}
                    </button>

                    {hasAnyFilter ? (
                        <button
                            type="button"
                            onClick={onResetAll}
                            className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[11px] font-medium text-muted hover:text-forest"
                        >
                            <RotateCcw className="size-3" />
                            Reset
                        </button>
                    ) : null}

                    <p role="status" aria-live="polite" className="ml-auto text-xs font-medium tabular-nums text-muted sm:ml-2">
                        Showing {visibleCount} of {filteredCount} items
                    </p>
                </div>
            </div>

            {showAdvanced ? (
                <div className="border-line grid gap-3 border-t pt-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-1">
                        <span className="text-xs font-medium text-muted">Category</span>
                        <SearchableSelect
                            value={categorySlug || '__ALL__'}
                            onChange={(val) => onUpdateFilters({ category: val === '__ALL__' ? '' : val })}
                            options={categoryOptions}
                            placeholder="All Categories"
                            searchPlaceholder="Search categories..."
                            emptyText="No matching category."
                            className="bg-white font-normal"
                        />
                    </div>

                    <div className="space-y-1">
                        <span className="text-xs font-medium text-muted">Marketplace Availability</span>
                        <Select
                            value={marketplace}
                            onValueChange={(val) => onUpdateFilters({ marketplace: val as CatalogMarketplaceFilter })}
                        >
                            <SelectTrigger className="h-8 w-full bg-white text-xs">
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
                        <span className="text-xs font-medium text-muted">Sort Order</span>
                        <Select value={sortBy} onValueChange={(val) => onUpdateFilters({ sort: val as CatalogSortOption })}>
                            <SelectTrigger className="h-8 w-full bg-white text-xs">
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
                        <div className="border-line flex h-8 w-full items-center justify-between rounded-md border bg-white px-3">
                            <span className="text-xs font-medium text-charcoal">Featured Only</span>
                            <Switch checked={featuredOnly} onCheckedChange={(checked) => onUpdateFilters({ featured: checked })} />
                        </div>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
