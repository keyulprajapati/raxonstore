import { ExternalLink } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { SitemapCustomUrlFormCard, SitemapRoutesTable, useSitemapManager, type SitemapRow } from '@/features/seo';
import { AdminLayout } from '@/layouts/AdminLayout';
import { storefrontRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { StorefrontRouteOption } from '@/types';

export default function Sitemaps({
    rows,
    siteUrl,
    availableRoutes,
}: {
    rows: SitemapRow[];
    siteUrl: string;
    availableRoutes: StorefrontRouteOption[];
}) {
    const {
        updating,
        safePage,
        pageSize,
        pagedRows,
        activeCount,
        selectedPresetPath,
        customForm,
        setPage,
        handlePageSizeChange,
        handlePresetPathChange,
        handleToggle,
        handlePriorityOrFreq,
        handleAddCustom,
        handleDeleteCustom,
    } = useSitemapManager(rows, availableRoutes);

    return (
        <AdminLayout title="Sitemap Manager">
            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-white px-6 py-4">
                    <div className="space-y-1">
                        <h2 className="font-heading text-base font-semibold">Dynamic XML Sitemap Controls</h2>
                        <p className="text-xs text-muted-foreground">
                            {activeCount} URL(s) currently emitted at <code className="text-foreground">{siteUrl.replace(/\/+$/, '')}/sitemap.xml</code>
                        </p>
                    </div>

                    <a href={storefrontRoutes.sitemapXml()} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ variant: 'outline' }), 'h-9 px-3.5 text-xs font-medium')}>
                        Open Live /sitemap.xml
                        <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                    </a>
                </div>

                <div className="grid gap-6 lg:grid-cols-12">
                    <SitemapRoutesTable
                        rows={pagedRows}
                        totalCount={rows.length}
                        page={safePage}
                        pageSize={pageSize}
                        updating={updating}
                        onToggle={handleToggle}
                        onPriorityOrFreq={handlePriorityOrFreq}
                        onDeleteCustom={handleDeleteCustom}
                        onPageChange={setPage}
                        onPageSizeChange={handlePageSizeChange}
                    />
                    <SitemapCustomUrlFormCard
                        form={customForm}
                        availableRoutes={availableRoutes}
                        selectedPresetPath={selectedPresetPath}
                        onPresetPathChange={handlePresetPathChange}
                        onSubmit={handleAddCustom}
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
