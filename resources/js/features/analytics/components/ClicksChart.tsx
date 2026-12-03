import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { ClicksDayPoint } from '../types';

const chartConfig = {
    amazon: {
        label: 'Amazon Redirects',
        color: 'var(--chart-1)',
    },
    flipkart: {
        label: 'Flipkart Redirects',
        color: 'var(--chart-2)',
    },
} satisfies ChartConfig;

export function ClicksChart({ data }: { data: ClicksDayPoint[] }) {
    return (
        <ChartContainer config={chartConfig} className="h-[240px] w-full">
            <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} fontSize={11} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar dataKey="amazon" fill="var(--color-amazon)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="flipkart" fill="var(--color-flipkart)" radius={[4, 4, 0, 0]} />
            </BarChart>
        </ChartContainer>
    );
}
