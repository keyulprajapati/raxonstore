export type UserRole = 'OWNER' | 'ADMIN' | 'STAFF';

export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export type MarketplacePlatform = 'AMAZON' | 'FLIPKART';

export type SitemapChangeFreq = 'always' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'yearly' | 'never';

export interface AdminUser {
    id: number | string;
    name: string;
    email: string;
    role: UserRole | string;
}

export interface Permissions {
    canManage: boolean;
}

export type NavLinkItem = {
    label: string;
    href: string;
};

export interface NavCategoryItem {
    id: string;
    name: string;
    slug: string;
    imageUrl: string;
    count: number;
}

export interface NavProductItem {
    id: string;
    name: string;
    slug: string;
    thumbnailUrl: string;
    categoryName: string;
    isFeatured: boolean;
}

export interface StorefrontSharedConfig {
    brandName: string;
    headerCtaLabel: string;
    headerCtaHref: string;
    headerNavLinks: NavLinkItem[];
    categories?: NavCategoryItem[];
    products?: NavProductItem[];
    footerText: string;
    footerNotice: string;
    footerCatalogLinks: NavLinkItem[];
    footerQuickLinks: NavLinkItem[];
    contactEmail: string;
    siteUrl: string;
}

export interface SeoMetadata {
    title: string;
    description: string;
    keywords?: string;
    canonical?: string;
    robots?: string;
    ogTitle?: string;
    ogDescription?: string;
    ogImage?: string;
    siteName?: string;
    twitterHandle?: string;
}

export interface MediaSelectOption {
    id: string;
    url: string;
    originalName: string;
    folder?: string;
    sizeBytes?: number;
    isDeletable?: boolean;
}

export interface StorefrontRouteOption {
    path: string;
    label: string;
    group: 'Page' | 'Category' | 'Product' | 'Filter';
}

export interface PaginationMeta {
    page: number;
    pageSize: number;
    total: number;
}

export interface SharedData {
    name: string;
    auth: {
        user: AdminUser | null;
        permissions?: Permissions;
    };
    storefront: StorefrontSharedConfig | null;
    adminMeta: {
        brandName: string;
        activeProductsCount: number;
    } | null;
    flash: {
        success?: string | null;
        error?: string | null;
    };
    [key: string]: unknown;
}

export type PageProps<T extends Record<string, unknown> = Record<string, unknown>> = SharedData & T;
