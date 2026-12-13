export interface ClicksDayPoint {
    date: string;
    amazon: number;
}

export interface TopProductStat {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string;
    status: string;
    amazonUrl: string | null;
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
    indexedPagesCount: number;
    mediaCount: number;
    chartData: ClicksDayPoint[];
    topProducts: TopProductStat[];
    topProductsPage: number;
    topProductsPageSize: number;
    topProductsTotal: number;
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

export interface GaDailyPoint {
    date: string;
    visitors: number;
    pageViews: number;
}

export interface GaTopPageItem {
    title: string;
    url: string;
    pageViews: number;
}

export interface GaReferrerItem {
    source: string;
    pageViews: number;
}

export interface GaCountryItem {
    country: string;
    pageViews: number;
}

export interface GaUserTypeItem {
    type: string;
    users: number;
}

export interface GoogleAnalyticsReport {
    days: number;
    propertyId: string;
    measurementId: string;
    propertyIdFromEnv: boolean;
    measurementIdFromEnv: boolean;
    hasCredentials: boolean;
    serviceAccountEmail: string | null;
    projectId: string | null;
    status: 'connected' | 'needs_property_id' | 'missing_credentials' | 'error' | 'unconfigured';
    errorMessage: string | null;
    summary: {
        totalVisitors: number;
        totalPageViews: number;
    };
    dailySeries: GaDailyPoint[];
    topPages: GaTopPageItem[];
    topReferrers: GaReferrerItem[];
    topCountries: GaCountryItem[];
    userTypes: GaUserTypeItem[];
}

export interface AnalyticsPageData {
    totalClicks: number;
    amazonClicks: number;
    chartData: ClicksDayPoint[];
    clicks: ClickRow[];
    page: number;
    pageSize: number;
    total: number;
    googleAnalytics: GoogleAnalyticsReport;
}
