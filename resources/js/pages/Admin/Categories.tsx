import { Link } from '@inertiajs/react';
import { Plus, Search, X } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CategoryTableCard, useCategoryManager, type CategoryRow } from '@/features/catalog';
import { usePermissions } from '@/hooks/use-permissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';

export default function Categories({ categories }: { categories: CategoryRow[] }) {
    const { canManage } = usePermissions();
    const {
        search,
        handleSearchChange,
        filteredCount,
        safePage,
        pageSize,
        pagedCategories,
        deletingId,
        handleDelete,
        setPage,
        handlePageSizeChange,
    } = useCategoryManager(categories);

    return (
        <AdminLayout title="Categories">
            <div className="space-y-5">
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="relative w-full sm:max-w-sm">
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(e) => handleSearchChange(e.target.value)}
                            placeholder="Search categories by name or slug..."
                            className="h-9 pr-9 pl-9 text-sm"
                        />
                        {search ? (
                            <button
                                type="button"
                                onClick={() => handleSearchChange('')}
                                aria-label="Clear search"
                                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        ) : null}
                    </div>

                    {canManage ? (
                        <Link
                            href={adminRoutes.categoryCreate()}
                            className={cn(buttonVariants({ size: 'sm' }), 'h-9 px-4 text-xs font-medium')}
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            New Category
                        </Link>
                    ) : null}
                </div>

                <CategoryTableCard
                    categories={pagedCategories}
                    totalCount={filteredCount}
                    page={safePage}
                    pageSize={pageSize}
                    canManage={canManage}
                    deletingId={deletingId}
                    onDelete={handleDelete}
                    onPageChange={setPage}
                    onPageSizeChange={handlePageSizeChange}
                />
            </div>
        </AdminLayout>
    );
}
