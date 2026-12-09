import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { ClicksDayPoint } from '../types';

const chartConfig = {
    amazon: {
        label: 'Amazon Redirects',
        color: 'var(--chart-1)',
    },
} satisfies ChartConfig;

export function ClicksChart({ data }: { data: ClicksDayPoint[] }) {
    return (
        <ChartContainer config={chartConfig} className="h-[250px] w-full">
            <BarChart data={data} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={10} fontSize={11} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip cursor={{ fill: 'rgba(231, 238, 224, 0.55)' }} content={<ChartTooltipContent />} />
                <Bar dataKey="amazon" fill="var(--color-amazon)" radius={[5, 5, 0, 0]} maxBarSize={44} />
            </BarChart>
        </ChartContainer>
    );
}
