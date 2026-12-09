<?php

declare(strict_types=1);

namespace App\Repositories\Eloquent;

use App\Models\Category;
use App\Models\CustomSitemapEntry;
use App\Models\PageSeo;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Repositories\Contracts\SeoRepositoryInterface;
use App\Support\StorefrontCache;
use Illuminate\Database\Eloquent\Collection;

final class EloquentSeoRepository implements SeoRepositoryInterface
{
    public function getOrCreateDefaultSettings(): SiteSetting
    {
        return StorefrontCache::rememberSiteSettings(
            static fn (): SiteSetting => SiteSetting::query()->firstOrCreate(
                ['setting_key' => 'default'],
                [
                    'brand_name' => 'Radiant',
                    'tagline' => 'Thoughtful Household & Workspace Essentials',
                    'header_cta_label' => 'Explore Catalog',
                    'header_cta_href' => '/products',
                    'header_nav_links' => [
                        ['label' => 'Home', 'href' => '/'],
                        ['label' => 'Products', 'href' => '/products'],
                        ['label' => 'About', 'href' => '/about'],
                    ],
                    'hero_badge' => 'Official Storefront • Amazon & Flipkart',
                    'hero_title' => 'Smart, Space-Saving Furniture & Organizers for Modern Homes',
                    'hero_subtitle' => "Explore Radiant's best-selling portable laptop tables, wall-mounted foldable desks, and floating wall shelves—available with fast delivery on Amazon and Flipkart.",
                    'hero_image_url' => '/images/hero-workspace.jpg',
                    'hero_primary_cta_label' => 'Explore Products',
                    'hero_primary_cta_href' => '/products',
                    'hero_secondary_cta_label' => 'About Radiant',
                    'hero_secondary_cta_href' => '/about',
                    'site_url' => config('app.url', 'http://localhost:8000'),
                    'default_seo_title' => 'Radiant | Smart Laptop Tables, Wall Desks & Home Organizers',
                    'title_template' => '%s | Radiant',
                    'default_seo_description' => 'Discover Radiant ergonomic study tables, multipurpose racks, kitchen organizers, and everyday home essentials.',
                    'default_og_image' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
                    'twitter_handle' => '@radiantliving',
                    'robots_allow_all' => true,
                    'robots_disallow_paths' => "/admin\n/api",
                    'footer_text' => 'Radiant Home & Workspace Essentials. Direct marketplace fulfillment via Amazon & Flipkart.',
                    'footer_notice' => 'Direct marketplace redirect storefront — purchases complete on Amazon & Flipkart.',
                    'footer_catalog_links' => [
                        ['label' => 'Home', 'href' => '/'],
                        ['label' => 'All Products', 'href' => '/products'],
                        ['label' => 'About Radiant', 'href' => '/about'],
                    ],
                    'footer_quick_links' => [
                        ['label' => 'Browse Collection', 'href' => '/products'],
                        ['label' => 'Contact Support', 'href' => 'mailto:support@radiant.in'],
                    ],
                    'contact_email' => 'support@radiant.in',
                    'amazon_store_url' => '',
                    'flipkart_store_url' => '',
                ],
            ),
        );
    }

    public function findPageSeoByKey(string $pageKey): ?PageSeo
    {
        /** @var Collection<string, PageSeo> $map */
        $map = StorefrontCache::rememberPageSeos(
            static fn (): Collection => PageSeo::query()->get()->keyBy('page_key'),
        );

        return $map->get($pageKey);
    }

    public function findPageSeoById(int $id): ?PageSeo
    {
        return PageSeo::query()->find($id);
    }

    public function listPageSeosOrdered(): Collection
    {
        return PageSeo::query()->orderBy('path')->get();
    }

    public function listCategoriesOrdered(): Collection
    {
        return Category::query()->orderBy('sort_order')->get();
    }

    public function listProductsOrdered(): Collection
    {
        return Product::query()->orderBy('sort_order')->get();
    }

    public function listCustomEntriesOrdered(): Collection
    {
        return CustomSitemapEntry::query()->orderBy('path')->get();
    }

    public function getSitemapData(): array
    {
        return [
            'settings' => $this->getOrCreateDefaultSettings(),
            'pages' => PageSeo::query()
                ->indexedForSitemap()
                ->orderByDesc('sitemap_priority')
                ->get(),
            'categories' => Category::query()
                ->indexedForSitemap()
                ->whereHas('products', static fn ($q) => $q->active())
                ->orderBy('sort_order')
                ->get(),
            'products' => Product::query()
                ->with(['images' => static fn ($q) => $q->orderBy('sort_order')])
                ->indexedForSitemap()
                ->orderBy('sort_order')
                ->orderByDesc('updated_at')
                ->get(),
            'customEntries' => CustomSitemapEntry::query()
                ->active()
                ->orderBy('path')
                ->get(),
        ];
    }

    public function listActiveCategoriesForRoutes(): Collection
    {
        return Category::query()
            ->active()
            ->whereHas('products', static fn ($q) => $q->active())
            ->orderBy('sort_order')
            ->get(['slug', 'name']);
    }

    public function listActiveProductsForRoutes(): Collection
    {
        return Product::query()->active()->orderBy('sort_order')->orderBy('name')->get(['slug', 'name']);
    }
}
