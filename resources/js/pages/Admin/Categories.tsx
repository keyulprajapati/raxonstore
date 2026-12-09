import { CategoryFormCard, CategoryTableCard, useCategoryManager, type CategoryRow } from '@/features/catalog';
import { AdminLayout } from '@/layouts/AdminLayout';

export default function Categories({ categories }: { categories: CategoryRow[] }) {
    const {
        form,
        editingId,
        safePage,
        pageSize,
        pagedCategories,
        loadForEdit,
        resetForm,
        handleSave,
        handleDelete,
        setPage,
        handlePageSizeChange,
    } = useCategoryManager(categories);

    return (
        <AdminLayout title="Categories">
            <div className="grid gap-6 lg:grid-cols-12">
                <CategoryTableCard
                    categories={pagedCategories}
                    totalCount={categories.length}
                    page={safePage}
                    pageSize={pageSize}
                    processing={form.processing}
                    onEdit={loadForEdit}
                    onDelete={handleDelete}
                    onPageChange={setPage}
                    onPageSizeChange={handlePageSizeChange}
                />
                <CategoryFormCard form={form} editingId={editingId} onReset={resetForm} onSubmit={handleSave} />
            </div>
        </AdminLayout>
    );
}
