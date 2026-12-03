import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ClickEventsTable, LazyClicksChart, type AnalyticsPageData } from '@/features/analytics';
import { AdminLayout } from '@/layouts/AdminLayout';

export default function Analytics({
    totalClicks,
    amazonClicks,
    flipkartClicks,
    chartData,
    clicks,
    page,
    pageSize,
    total,
}: AnalyticsPageData) {
    return (
        <AdminLayout title="Redirect Analytics">
            <div className="space-y-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <Card className="border-border shadow-none">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">Total Outbound Redirects</p>
                            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums">{totalClicks}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border shadow-none">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">Amazon Redirects</p>
                            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-primary">{amazonClicks}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border shadow-none">
                        <CardContent className="p-4">
                            <p className="text-xs text-muted-foreground">Flipkart Redirects</p>
                            <p className="mt-1 font-heading text-2xl font-semibold tabular-nums text-[#1D4ED8]">{flipkartClicks}</p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-border shadow-none">
                    <CardHeader className="border-b border-border px-4 py-3">
                        <CardTitle className="font-heading text-[15px] font-semibold">14-Day Outbound Marketplace Trend</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4">
                        <LazyClicksChart data={chartData} />
                    </CardContent>
                </Card>

                <ClickEventsTable clicks={clicks} page={page} pageSize={pageSize} total={total} />
            </div>
        </AdminLayout>
    );
}
