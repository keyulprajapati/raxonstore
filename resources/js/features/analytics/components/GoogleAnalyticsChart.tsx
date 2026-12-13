import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { GaDailyPoint } from '../types';

const gaChartConfig = {
    visitors: {
        label: 'Active Visitors',
        color: '#1f3d2b',
    },
    pageViews: {
        label: 'Page Views',
        color: '#5b8a6b',
    },
} satisfies ChartConfig;

export function GoogleAnalyticsChart({ data }: { data: GaDailyPoint[] }) {
    return (
        <ChartContainer config={gaChartConfig} className="h-[260px] w-full">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} fontSize={11} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip cursor={{ fill: 'rgba(231, 238, 224, 0.55)' }} content={<ChartTooltipContent />} />
                <Bar dataKey="visitors" fill="var(--color-visitors)" radius={[4, 4, 0, 0]} maxBarSize={32} />
                <Bar dataKey="pageViews" fill="var(--color-pageViews)" radius={[4, 4, 0, 0]} maxBarSize={32} />
            </BarChart>
        </ChartContainer>
    );
}
