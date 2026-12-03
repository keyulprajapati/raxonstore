import { ExternalLink, MousePointerClick, Package, ShoppingBag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { DashboardStats } from '../types';

export function DashboardKpiGrid({ stats }: { stats: DashboardStats }) {
    const shareText = (count: number) =>
        stats.totalClicks > 0 ? `${Math.round((count / stats.totalClicks) * 100)}% share` : 'Ready to track';

    const kpis = [
        {
            label: 'Active Products',
            value: stats.activeProducts,
            meta: `${stats.totalProducts} total (${stats.draftProducts} draft)`,
            icon: Package,
        },
        {
            label: 'Total Outbound Clicks',
            value: stats.totalClicks,
            meta: 'Amazon & Flipkart combined',
            icon: MousePointerClick,
        },
        {
            label: 'Amazon Redirects',
            value: stats.amazonClicks,
            meta: shareText(stats.amazonClicks),
            icon: ShoppingBag,
        },
        {
            label: 'Flipkart Redirects',
            value: stats.flipkartClicks,
            meta: shareText(stats.flipkartClicks),
            icon: ExternalLink,
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {kpis.map((kpi) => {
                const Icon = kpi.icon;
                return (
                    <Card key={kpi.label} className="border-border shadow-none">
                        <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-medium text-muted-foreground">{kpi.label}</span>
                                <Icon className="h-4 w-4 text-primary" strokeWidth={1.75} />
                            </div>
                            <p className="mt-2 font-heading text-2xl font-semibold tabular-nums text-foreground">
                                {kpi.value.toLocaleString('en-IN')}
                            </p>
                            <p className="mt-1 text-[11px] text-muted-foreground">{kpi.meta}</p>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
