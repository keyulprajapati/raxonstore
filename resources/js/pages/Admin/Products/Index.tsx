import { Link } from '@inertiajs/react';
import { Button, buttonVariants } from '@/components/ui/button';
import {
    ProductDeleteDialog,
    ProductsGrid,
    ProductsTable,
    ProductsToolbar,
    useAdminProductsTable,
    type ProductsIndexProps,
} from '@/features/catalog';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';

export default function Index(props: ProductsIndexProps) {
    const {
        viewMode,
        setViewMode,
        searchValue,
        showAdvanced,
        setShowAdvanced,
        rowSelection,
        setRowSelection,
        deleteTarget,
        setDeleteTarget,
        submitting,
        selectedIds,
        advancedCount,
        handleSearchChange,
        clearSearch,
        resetAllFilters,
        updateQueryParams,
        handleBulkStatus,
        handleConfirmDelete,
    } = useAdminProductsTable(props);

    return (
        <AdminLayout title="Products">
            <div className="space-y-4">
                <ProductsToolbar
                    counts={props.counts}
                    categories={props.categories}
                    initialStatus={props.initialStatus}
                    searchValue={searchValue}
                    initialCategory={props.initialCategory}
                    initialMarketplace={props.initialMarketplace}
                    initialSitemap={props.initialSitemap}
                    initialSort={props.initialSort}
                    showAdvanced={showAdvanced}
                    advancedCount={advancedCount}
                    viewMode={viewMode}
                    onSearchChange={handleSearchChange}
                    onClearSearch={clearSearch}
                    onToggleAdvanced={() => setShowAdvanced((prev) => !prev)}
                    onViewModeChange={setViewMode}
                    onUpdateQueryParams={updateQueryParams}
                    onResetAll={resetAllFilters}
                />

                {selectedIds.length > 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/40 bg-accent px-4 py-2 text-xs">
                        <span className="font-medium text-accent-foreground">{selectedIds.length} product(s) selected</span>
                        <div className="flex items-center gap-2">
                            <Button type="button" size="sm" variant="outline" disabled={submitting} onClick={() => handleBulkStatus('ACTIVE')} className="h-7 bg-white text-xs">
                                Set Active
                            </Button>
                            <Button type="button" size="sm" variant="outline" disabled={submitting} onClick={() => handleBulkStatus('DRAFT')} className="h-7 bg-white text-xs">
                                Set Draft
                            </Button>
                            <Button type="button" size="sm" variant="outline" disabled={submitting} onClick={() => handleBulkStatus('ARCHIVED')} className="h-7 bg-white text-xs">
                                Archive
                            </Button>
                        </div>
                    </div>
                ) : null}

                {props.products.length === 0 ? (
                    <div className="relative rounded-lg border border-border bg-white p-12 text-center">
                        <span aria-hidden="true" className="pointer-events-none absolute top-3 left-3 h-4 w-4 rounded-tl border-t-2 border-l-2 border-primary" />
                        <span aria-hidden="true" className="pointer-events-none absolute right-3 bottom-3 h-4 w-4 rounded-br border-r-2 border-b-2 border-primary" />
                        <h2 className="font-heading text-base font-semibold text-foreground">No products found</h2>
                        <p className="mt-1 text-xs text-muted-foreground">Create a product with Amazon/Flipkart links and SEO metadata or adjust your filters.</p>
                        <Link href={adminRoutes.productCreate()} className={cn(buttonVariants({ size: 'sm' }), 'mt-4 h-8 text-xs')}>
                            Create Product
                        </Link>
                    </div>
                ) : viewMode === 'table' ? (
                    <ProductsTable
                        products={props.products}
                        rowSelection={rowSelection}
                        onRowSelectionChange={setRowSelection}
                        onDeleteRequest={setDeleteTarget}
                        page={props.page}
                        pageSize={props.pageSize}
                        totalItems={props.totalItems}
                        onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
                        onPageSizeChange={(nextSize) => updateQueryParams({ page: 1, pageSize: nextSize })}
                    />
                ) : (
                    <ProductsGrid
                        products={props.products}
                        page={props.page}
                        pageSize={props.pageSize}
                        totalItems={props.totalItems}
                        onPageChange={(nextPage) => updateQueryParams({ page: nextPage })}
                        onPageSizeChange={(nextSize) => updateQueryParams({ page: 1, pageSize: nextSize })}
                    />
                )}

                <ProductDeleteDialog
                    target={deleteTarget}
                    submitting={submitting}
                    onClose={() => setDeleteTarget(null)}
                    onConfirm={handleConfirmDelete}
                />
            </div>
        </AdminLayout>
    );
}
