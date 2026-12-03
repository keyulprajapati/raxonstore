import { Link } from '@inertiajs/react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    DashboardKpiGrid,
    LazyClicksChart,
    RecentActivityFeed,
    SeoStorageHealthCard,
    TopProductsTable,
    type DashboardStats,
} from '@/features/analytics';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';

export default function Dashboard({ stats }: { stats: DashboardStats }) {
    return (
        <AdminLayout title="Dashboard">
            <div className="space-y-4">
                <DashboardKpiGrid stats={stats} />

                <div className="grid gap-3 lg:grid-cols-12">
                    <Card className="border-border shadow-none lg:col-span-8">
                        <CardHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3.5">
                            <div>
                                <CardTitle className="font-heading text-[15px] font-semibold">Marketplace Redirects (Last 14 Days)</CardTitle>
                                <p className="text-xs text-muted-foreground">Outbound clicks via /go/[slug] to Amazon and Flipkart</p>
                            </div>
                            <Link href={adminRoutes.analytics()} className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 text-xs')}>
                                Full Analytics
                            </Link>
                        </CardHeader>
                        <CardContent className="p-4">
                            <LazyClicksChart data={stats.chartData} />
                        </CardContent>
                    </Card>

                    <SeoStorageHealthCard indexedPagesCount={stats.indexedPagesCount} mediaCount={stats.mediaCount} />
                </div>

                <div className="grid gap-3 lg:grid-cols-12">
                    <TopProductsTable products={stats.topProducts} />
                    <RecentActivityFeed activities={stats.recentActivities} />
                </div>
            </div>
        </AdminLayout>
    );
}
