import { Link } from '@inertiajs/react';
import { LayoutGrid, List, Plus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { SearchableSelect } from '@/components/admin/searchable-select';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { AdminProductCounts } from '../types';

interface ProductsToolbarProps {
    counts: AdminProductCounts;
    categories: Array<{ id: string; name: string }>;
    initialStatus: string;
    searchValue: string;
    initialCategory: string;
    initialMarketplace: string;
    initialSitemap: string;
    initialSort: string;
    showAdvanced: boolean;
    advancedCount: number;
    viewMode: 'table' | 'grid';
    onSearchChange: (val: string) => void;
    onClearSearch: () => void;
    onToggleAdvanced: () => void;
    onViewModeChange: (mode: 'table' | 'grid') => void;
    onUpdateQueryParams: (patch: Record<string, string | number>) => void;
    onResetAll: () => void;
}

export function ProductsToolbar({
    counts,
    categories,
    initialStatus,
    searchValue,
    initialCategory,
    initialMarketplace,
    initialSitemap,
    initialSort,
    showAdvanced,
    advancedCount,
    viewMode,
    onSearchChange,
    onClearSearch,
    onToggleAdvanced,
    onViewModeChange,
    onUpdateQueryParams,
    onResetAll,
}: ProductsToolbarProps) {
    return (
        <div className="space-y-3 rounded-lg border border-border bg-white p-3.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <Tabs value={initialStatus} onValueChange={(val) => onUpdateQueryParams({ status: val })}>
                    <TabsList className="h-8">
                        <TabsTrigger value="ALL" className="text-xs">
                            All ({counts.ALL})
                        </TabsTrigger>
                        <TabsTrigger value="ACTIVE" className="text-xs">
                            Active ({counts.ACTIVE})
                        </TabsTrigger>
                        <TabsTrigger value="DRAFT" className="text-xs">
                            Draft ({counts.DRAFT})
                        </TabsTrigger>
                        <TabsTrigger value="ARCHIVED" className="text-xs">
                            Archived ({counts.ARCHIVED})
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="relative">
                        <Search className="pointer-events-none absolute top-2 left-2.5 h-3.5 w-3.5 text-muted-foreground" />
                        <Input
                            value={searchValue}
                            onChange={(e) => onSearchChange(e.target.value)}
                            placeholder="Search title, slug, SKU..."
                            aria-label="Search products"
                            className="h-8 w-56 pr-7 pl-8 text-xs"
                        />
                        {searchValue ? (
                            <button
                                type="button"
                                onClick={onClearSearch}
                                aria-label="Clear search"
                                className="absolute top-2 right-2 text-muted-foreground hover:text-foreground"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        ) : null}
                    </div>

                    <Button
                        type="button"
                        variant={showAdvanced || advancedCount > 0 ? 'secondary' : 'outline'}
                        size="sm"
                        onClick={onToggleAdvanced}
                        className="h-8 text-xs"
                    >
                        <SlidersHorizontal className="mr-1.5 h-3.5 w-3.5 text-primary" />
                        Filter
                        {advancedCount > 0 ? (
                            <Badge className="ml-1.5 rounded-full bg-primary px-1.5 py-0 text-[10px] text-primary-foreground">
                                {advancedCount}
                            </Badge>
                        ) : null}
                    </Button>

                    <div className="flex items-center rounded-md border border-border p-0.5">
                        <Button
                            type="button"
                            variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                            size="icon"
                            aria-label="Table view"
                            onClick={() => onViewModeChange('table')}
                            className="h-7 w-7"
                        >
                            <List className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                            type="button"
                            variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                            size="icon"
                            aria-label="Grid view"
                            onClick={() => onViewModeChange('grid')}
                            className="h-7 w-7"
                        >
                            <LayoutGrid className="h-3.5 w-3.5" />
                        </Button>
                    </div>

                    <Link href={adminRoutes.productCreate()} className={cn(buttonVariants({ size: 'sm' }), 'h-8 text-xs')}>
                        <Plus className="mr-1 h-3.5 w-3.5" />
                        Create Product
                    </Link>
                </div>
            </div>

            {showAdvanced ? (
                <div className="grid gap-2.5 border-t border-border pt-3 sm:grid-cols-2 lg:grid-cols-5">
                    <SearchableSelect
                        value={initialCategory}
                        onChange={(val) => onUpdateQueryParams({ category: val })}
                        options={[{ value: 'ALL', label: 'All Categories' }, ...categories.map((cat) => ({ value: cat.id, label: cat.name }))]}
                        searchPlaceholder="Search categories..."
                    />

                    <Select value={initialMarketplace} onValueChange={(val) => val && onUpdateQueryParams({ marketplace: val })}>
                        <SelectTrigger className="h-8 w-full text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Marketplaces</SelectItem>
                            <SelectItem value="AMAZON">Amazon Linked</SelectItem>
                            <SelectItem value="FLIPKART">Flipkart Linked</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={initialSitemap} onValueChange={(val) => val && onUpdateQueryParams({ sitemap: val })}>
                        <SelectTrigger className="h-8 w-full text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">Sitemap: All</SelectItem>
                            <SelectItem value="INDEXED">Sitemap: Indexed</SelectItem>
                            <SelectItem value="EXCLUDED">Sitemap: Excluded</SelectItem>
                        </SelectContent>
                    </Select>

                    <Select value={initialSort} onValueChange={(val) => val && onUpdateQueryParams({ sort: val })}>
                        <SelectTrigger className="h-8 w-full text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="default">Sort: Default</SelectItem>
                            <SelectItem value="newest">Newest First</SelectItem>
                            <SelectItem value="popular">Most Clicked</SelectItem>
                            <SelectItem value="name_asc">Name: A to Z</SelectItem>
                            <SelectItem value="name_desc">Name: Z to A</SelectItem>
                        </SelectContent>
                    </Select>

                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={onResetAll}
                        className="h-8 justify-center text-xs text-muted-foreground hover:text-foreground"
                    >
                        <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                        Reset Filters
                    </Button>
                </div>
            ) : null}
        </div>
    );
}
