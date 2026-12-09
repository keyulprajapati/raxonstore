import { Globe, MousePointerClick, Package, ShoppingBag } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { DashboardStats } from '../types';

export function DashboardKpiGrid({ stats }: { stats: DashboardStats }) {
    const shareText = (count: number) =>
        stats.totalClicks > 0 ? `${Math.round((count / stats.totalClicks) * 100)}% of total clicks` : 'Ready to track';

    const kpis = [
        {
            label: 'Active Products',
            value: stats.activeProducts,
            meta: `${stats.totalProducts.toLocaleString('en-IN')} total (${stats.draftProducts} draft)`,
            icon: Package,
        },
        {
            label: 'Total Outbound Clicks',
            value: stats.totalClicks,
            meta: 'All tracked Amazon redirects',
            icon: MousePointerClick,
        },
        {
            label: 'Amazon Redirects',
            value: stats.amazonClicks,
            meta: shareText(stats.amazonClicks),
            icon: ShoppingBag,
        },
        {
            label: 'Indexed SEO Products',
            value: stats.indexedPagesCount,
            meta: `${stats.mediaCount} local media assets`,
            icon: Globe,
        },
    ];

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => {
                const Icon = kpi.icon;
                return (
                    <Card key={kpi.label} className="h-full border-border shadow-none">
                        <CardContent className="flex h-full flex-col justify-between p-5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-medium text-muted-foreground">{kpi.label}</span>
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/70 text-primary">
                                    <Icon className="h-4 w-4" strokeWidth={1.75} />
                                </span>
                            </div>
                            <div className="mt-3">
                                <p className="font-heading text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                                    {kpi.value.toLocaleString('en-IN')}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">{kpi.meta}</p>
                            </div>
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}
