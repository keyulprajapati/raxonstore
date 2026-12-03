export interface ClicksDayPoint {
    date: string;
    amazon: number;
    flipkart: number;
}

export interface TopProductStat {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string;
    status: string;
    amazonUrl: string | null;
    flipkartUrl: string | null;
    clickCount: number;
}

export interface ActivityLogItem {
    id: string;
    action: string;
    entity: string;
    summary: string;
    createdAt: string;
}

export interface DashboardStats {
    totalProducts: number;
    activeProducts: number;
    draftProducts: number;
    totalClicks: number;
    amazonClicks: number;
    flipkartClicks: number;
    indexedPagesCount: number;
    mediaCount: number;
    chartData: ClicksDayPoint[];
    topProducts: TopProductStat[];
    recentActivities: ActivityLogItem[];
}

export interface ClickRow {
    id: string;
    platform: string;
    createdAt: string;
    product: {
        id: string;
        name: string;
    };
}

export interface AnalyticsPageData {
    totalClicks: number;
    amazonClicks: number;
    flipkartClicks: number;
    chartData: ClicksDayPoint[];
    clicks: ClickRow[];
    page: number;
    pageSize: number;
    total: number;
}
