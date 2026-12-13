export const adminRoutes = {
    login: () => '/admin/login',
    logout: () => '/admin/logout',
    dashboard: () => '/admin/dashboard',
    products: () => '/admin/products',
    productCreate: () => '/admin/products/new',
    productEdit: (id: string | number) => `/admin/products/${id}`,
    productsBulkStatus: () => '/admin/products/bulk-status',
    categories: () => '/admin/categories',
    categoryCreate: () => '/admin/categories/new',
    categoryEdit: (id: string | number) => `/admin/categories/${id}`,
    categoryItem: (id: string | number) => `/admin/categories/${id}`,
    seo: () => '/admin/seo',
    seoUpsert: () => '/admin/seo',
    seoDelete: (id: string | number) => `/admin/seo/${id}`,
    sitemaps: () => '/admin/sitemaps',
    sitemapsCustom: () => '/admin/sitemaps/custom',
    sitemapsControl: () => '/admin/sitemaps/control',
    sitemapsCustomDelete: (id: string | number) => `/admin/sitemaps/custom/${id}`,
    analytics: () => '/admin/analytics',
    analyticsConfig: () => '/admin/analytics/config',
    media: () => '/admin/media',
    mediaDelete: (id: string | number) => `/admin/media/${id}`,
    marketplaceSync: () => '/admin/marketplace-sync',
    marketplaceSyncUpdate: (platform: string) => `/admin/marketplace-sync/${platform.toLowerCase()}`,
    marketplaceSyncTest: (platform: string) => `/admin/marketplace-sync/${platform.toLowerCase()}/test`,
    marketplaceSyncRun: (platform: string) => `/admin/marketplace-sync/${platform.toLowerCase()}/sync`,
    jobs: () => '/admin/jobs',
    jobsRetryAll: () => '/admin/jobs/retry-all',
    jobsFlush: () => '/admin/jobs/flush',
    jobsRetry: (uuid: string) => `/admin/jobs/${encodeURIComponent(uuid)}/retry`,
    jobsForget: (uuid: string) => `/admin/jobs/${encodeURIComponent(uuid)}`,
    logViewer: () => '/admin/log-viewer',
    amazonSyncGuide: () => '/admin/guides/amazon-sync',
    amazonSyncGuidePdf: () => '/admin/guides/amazon-sync.pdf',
    amazonKeysGuide: () => '/admin/guides/amazon-keys',
    amazonKeysGuidePdf: () => '/admin/guides/amazon-keys.pdf',
    manuals: () => '/admin/manuals',
    userManualGuide: () => '/admin/guides/user-manual',
    userManualGuidePdf: () => '/admin/guides/user-manual.pdf',
    productSyncLogicGuide: () => '/admin/guides/product-sync-logic',
    productSyncLogicGuidePdf: () => '/admin/guides/product-sync-logic.pdf',
    moduleManualGuide: (module: string) => `/admin/guides/modules/${module}`,
    moduleManualGuidePdf: (module: string) => `/admin/guides/modules/${module}.pdf`,
    settings: () => '/admin/settings',
} as const;

export const storefrontRoutes = {
    home: () => '/',
    products: () => '/products',
    productShow: (slug: string) => `/products/${slug}`,
    about: () => '/about',
    redirect: (slug: string, platform: 'amazon' = 'amazon') => `/go/${slug}?platform=${platform}`,
    sitemapXml: () => '/sitemap.xml',
    robotsTxt: () => '/robots.txt',
} as const;

export function getAdminPageTitle(pathname: string): string {
    if (pathname.startsWith('/admin/products/new')) return 'Create Product';
    if (/^\/admin\/products\/\d+/.test(pathname)) return 'Edit Product';
    if (pathname.startsWith('/admin/products')) return 'Products';
    if (pathname.startsWith('/admin/categories/new')) return 'Create Category';
    if (/^\/admin\/categories\/\d+/.test(pathname)) return 'Edit Category';
    if (pathname.startsWith('/admin/categories')) return 'Categories';
    if (pathname.startsWith('/admin/seo')) return 'SEO Manager';
    if (pathname.startsWith('/admin/sitemaps')) return 'Sitemap Manager';
    if (pathname.startsWith('/admin/analytics')) return 'Redirect Analytics';
    if (pathname.startsWith('/admin/media')) return 'Local Media Storage';
    if (pathname.startsWith('/admin/marketplace-sync')) return 'Marketplace Sync';
    if (pathname.startsWith('/admin/jobs')) return 'Queue & Job Logs';
    if (pathname.startsWith('/admin/manuals')) return 'User Manuals';
    if (pathname.startsWith('/admin/settings')) return 'Site & Robots Settings';
    return 'Dashboard';
}
