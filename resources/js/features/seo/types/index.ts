import type { NavLinkItem } from '@/types';

export type PageSeoRow = {
    id: string;
    page_key: string;
    path: string;
    title: string;
    seo_title: string;
    seo_description: string;
    seo_keywords: string;
    og_title: string;
    og_description: string;
    og_image: string;
    canonical_url: string;
    no_index: boolean;
    no_follow: boolean;
    hero_headline: string;
    hero_body: string;
    include_in_sitemap: boolean;
    sitemap_priority: number;
    sitemap_change_freq: string;
};

export interface SitemapRow {
    id: string;
    type: 'product' | 'page' | 'category' | 'custom';
    label: string;
    path: string;
    includeInSitemap: boolean;
    priority: number;
    changeFreq: string;
    statusLabel: string;
}

export type CustomEntryFormValues = {
    path: string;
    label: string;
    priority: number;
    change_freq: string;
    is_active: boolean;
};

export type SettingsSectionKey = 'header' | 'hero' | 'footer' | 'seo' | 'robots';

export type SiteSettingsFormValues = {
    brand_name: string;
    tagline: string;
    header_cta_label: string;
    header_cta_href: string;
    header_nav_links: NavLinkItem[];
    hero_badge: string;
    hero_title: string;
    hero_subtitle: string;
    hero_image_url: string;
    hero_primary_cta_label: string;
    hero_primary_cta_href: string;
    hero_secondary_cta_label: string;
    hero_secondary_cta_href: string;
    site_url: string;
    default_seo_title: string;
    title_template: string;
    default_seo_description: string;
    default_og_image: string;
    twitter_handle: string;
    robots_allow_all: boolean;
    robots_disallow_paths: string;
    footer_text: string;
    footer_notice: string;
    footer_catalog_links: NavLinkItem[];
    footer_quick_links: NavLinkItem[];
    contact_email: string;
    amazon_store_url: string;
    flipkart_store_url: string;
};
