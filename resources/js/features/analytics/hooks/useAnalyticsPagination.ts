import { useCallback } from 'react';
import { navigateAnalyticsPage } from '../services/analyticsService';

export function useAnalyticsPagination(pageSize: number) {
    const onPageChange = useCallback(
        (nextPage: number) => navigateAnalyticsPage(nextPage, pageSize),
        [pageSize],
    );

    const onPageSizeChange = useCallback(
        (nextPageSize: number) => navigateAnalyticsPage(1, nextPageSize),
        [],
    );

    return {
        onPageChange,
        onPageSizeChange,
    };
}
