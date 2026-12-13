import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    ClickEventsTable,
    GoogleAnalyticsSection,
    LazyClicksChart,
    type AnalyticsPageData,
} from '@/features/analytics';
import { AdminLayout } from '@/layouts/AdminLayout';

export default function Analytics({
    totalClicks,
    amazonClicks,
    chartData,
    clicks,
    page,
    pageSize,
    total,
    googleAnalytics,
}: AnalyticsPageData) {
    return (
        <AdminLayout title="Analytics">
            <div className="space-y-6">
                <GoogleAnalyticsSection report={googleAnalytics} />

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Card className="border-border shadow-none">
                        <CardContent className="p-5">
                            <p className="text-xs font-medium text-muted-foreground">Total Outbound Redirects</p>
                            <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums">{totalClicks}</p>
                        </CardContent>
                    </Card>
                    <Card className="border-border shadow-none">
                        <CardContent className="p-5">
                            <p className="text-xs font-medium text-muted-foreground">Amazon Redirects</p>
                            <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums text-primary">{amazonClicks}</p>
                        </CardContent>
                    </Card>
                </div>

                <Card className="border-border shadow-none">
                    <CardHeader className="border-b border-border px-6 py-4">
                        <CardTitle className="font-heading text-base font-semibold">14-Day Outbound Marketplace Trend</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <LazyClicksChart data={chartData} />
                    </CardContent>
                </Card>

                <ClickEventsTable clicks={clicks} page={page} pageSize={pageSize} total={total} />
            </div>
        </AdminLayout>
    );
}
