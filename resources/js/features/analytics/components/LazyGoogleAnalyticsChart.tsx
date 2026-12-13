import { lazy, Suspense } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import type { GaDailyPoint } from '../types';

const AsyncGoogleAnalyticsChart = lazy(() =>
    import('./GoogleAnalyticsChart').then((module) => ({ default: module.GoogleAnalyticsChart })),
);

export function LazyGoogleAnalyticsChart({ data }: { data: GaDailyPoint[] }) {
    return (
        <Suspense fallback={<Skeleton className="h-[260px] w-full rounded-md" />}>
            <AsyncGoogleAnalyticsChart data={data} />
        </Suspense>
    );
}
