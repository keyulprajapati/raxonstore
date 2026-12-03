import type { ProductCardData } from '@/components/storefront/product-card';

export type CatalogSortOption = 'default' | 'newest' | 'popular' | 'name_asc' | 'name_desc';
export type CatalogMarketplaceFilter = 'ALL' | 'AMAZON' | 'FLIPKART';
export type CatalogSitemapFilter = 'ALL' | 'INDEXED' | 'EXCLUDED';

export interface ExplorerProduct extends ProductCardData {
    sku?: string | null;
    seoKeywords?: string;
    clickCount: number;
    sortOrder: number;
    createdAt: string;
}

export interface ExplorerCategory {
    id: string;
    name: string;
    slug: string;
    imageUrl?: string;
    count: number;
}

export interface CatalogFilterState {
    q: string;
    category: string;
    marketplace: CatalogMarketplaceFilter;
    featured: boolean;
    sort: CatalogSortOption;
}

export interface ProductDetailItem {
    id: string;
    name: string;
    slug: string;
    sku: string | null;
    shortDescription: string;
    description: string;
    highlights: string[];
    specifications: Array<{ label: string; value: string }>;
    amazonUrl: string | null;
    flipkartUrl: string | null;
    thumbnailUrl: string;
    seoDescription: string;
    category: { name: string; slug: string } | null;
    images: Array<{ id: string; url: string; alt: string }>;
}

export interface AdminProductRow {
    id: string;
    name: string;
    slug: string;
    sku: string | null;
    thumbnailUrl: string;
    status: string;
    isFeatured: boolean;
    amazonUrl: string | null;
    flipkartUrl: string | null;
    includeInSitemap: boolean;
    clickCount: number;
    updatedAt: string;
    category: { id: string; name: string } | null;
}

export interface AdminProductCounts {
    ALL: number;
    ACTIVE: number;
    DRAFT: number;
    ARCHIVED: number;
}

export interface ProductsIndexProps {
    products: AdminProductRow[];
    categories: Array<{ id: string; name: string }>;
    initialQuery: string;
    initialStatus: string;
    initialCategory: string;
    initialMarketplace: CatalogMarketplaceFilter;
    initialSitemap: CatalogSitemapFilter;
    initialSort: CatalogSortOption;
    page: number;
    pageSize: number;
    totalItems: number;
    counts: AdminProductCounts;
}

export type ProductEditorValues = {
    name: string;
    slug: string;
    sku: string;
    short_description: string;
    description: string;
    highlights: string[];
    specifications: Array<{ label: string; value: string }>;
    amazon_url: string;
    flipkart_url: string;
    thumbnail_url: string;
    images: Array<{ url: string; alt: string }>;
    status: string;
    is_featured: boolean;
    sort_order: number;
    category_id: string;
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    og_image: string;
    canonical_url: string;
    no_index: boolean;
    include_in_sitemap: boolean;
    sitemap_priority: number;
    sitemap_change_freq: string;
};

export interface CategoryRow {
    id: string;
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    seoTitle: string;
    seoDescription: string;
    includeInSitemap: boolean;
    sitemapPriority: number;
    sitemapChangeFreq: string;
    sortOrder: number;
    isActive: boolean;
    productCount: number;
}

export type CategoryFormValues = {
    name: string;
    slug: string;
    description: string;
    image_url: string;
    seo_title: string;
    seo_description: string;
    include_in_sitemap: boolean;
    sitemap_priority: number;
    sitemap_change_freq: string;
    sort_order: number;
    is_active: boolean;
};
