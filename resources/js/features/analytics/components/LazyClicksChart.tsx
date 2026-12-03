import { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { ClicksDayPoint } from '../types';

const AsyncClicksChart = lazy(() =>
    import('./ClicksChart').then((module) => ({ default: module.ClicksChart })),
);

export function LazyClicksChart({ data }: { data: ClicksDayPoint[] }) {
    return (
        <Suspense fallback={<Skeleton className="h-[240px] w-full rounded-md" />}>
            <AsyncClicksChart data={data} />
        </Suspense>
    );
}
