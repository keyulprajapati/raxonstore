<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;
use App\Models\Category;
use App\Models\CustomSitemapEntry;
use App\Models\PageSeo;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Repositories\Contracts\SeoRepositoryInterface;
use Illuminate\Database\Eloquent\Collection;

final readonly class SeoService
{
    public function __construct(
        private SeoRepositoryInterface $seoRepository,
    ) {}

    public function getSiteSettings(): SiteSetting
    {
        return $this->seoRepository->getOrCreateDefaultSettings();
    }

    public function findPageSeo(string $pageKey): ?PageSeo
    {
        return $this->seoRepository->findPageSeoByKey($pageKey);
    }

    /**
     * @return Collection<int, PageSeo>
     */
    public function listPageSeos()
    {
        return $this->seoRepository->listPageSeosOrdered();
    }

    public function resolveAbsoluteUrl(string $siteUrl, ?string $pathOrUrl): string
    {
        $base = rtrim($siteUrl, '/');
        if ($pathOrUrl === null || $pathOrUrl === '') {
            return $base;
        }
        if (preg_match('/^https?:\/\//i', $pathOrUrl) === 1) {
            return $pathOrUrl;
        }
        $cleanPath = str_starts_with($pathOrUrl, '/') ? $pathOrUrl : '/'.$pathOrUrl;

        return $base.$cleanPath;
    }

    /**
     * @param  array<string, string>  $fallback
     * @return array<string, mixed>
     */
    public function buildPageMetadata(string $pageKey, array $fallback = []): array
    {
        $settings = $this->getSiteSettings();
        $pageSeo = $this->findPageSeo($pageKey);

        $title = $pageSeo?->seo_title ?: ($fallback['title'] ?? $settings->default_seo_title);
        $description = $pageSeo?->seo_description ?: ($fallback['description'] ?? $settings->default_seo_description);
        $ogTitle = $pageSeo?->og_title ?: $title;
        $ogDescription = $pageSeo?->og_description ?: $description;
        $ogImage = $this->resolveAbsoluteUrl($settings->site_url, $pageSeo?->og_image ?: $settings->default_og_image);
        $canonical = $pageSeo?->canonical_url ?: $this->resolveAbsoluteUrl($settings->site_url, $pageSeo?->path ?: ($fallback['path'] ?? '/'));

        $robots = sprintf(
            '%s, %s',
            ($pageSeo?->no_index ?? false) ? 'noindex' : 'index',
            ($pageSeo?->no_follow ?? false) ? 'nofollow' : 'follow',
        );

        return [
            'title' => $title,
            'description' => $description,
            'keywords' => $pageSeo?->seo_keywords ?: '',
            'canonical' => $canonical,
            'robots' => $robots,
            'ogTitle' => $ogTitle,
            'ogDescription' => $ogDescription,
            'ogImage' => $ogImage,
            'siteName' => $settings->brand_name,
            'twitterHandle' => $settings->twitter_handle,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function buildProductMetadata(Product $product, SiteSetting $settings): array
    {
        $title = $product->seo_title ?: $product->name;
        $description = $product->seo_description ?: $product->short_description ?: $settings->default_seo_description;
        $ogImage = $this->resolveAbsoluteUrl($settings->site_url, $product->og_image ?: $product->thumbnail_url ?: $settings->default_og_image);
        $canonical = $product->canonical_url ?: $this->resolveAbsoluteUrl($settings->site_url, '/products/'.$product->slug);
        $robots = $product->no_index ? 'noindex, nofollow' : 'index, follow';

        return [
            'title' => $title,
            'description' => $description,
            'keywords' => $product->seo_keywords ?: '',
            'canonical' => $canonical,
            'robots' => $robots,
            'ogTitle' => $title,
            'ogDescription' => $description,
            'ogImage' => $ogImage,
            'siteName' => $settings->brand_name,
            'twitterHandle' => $settings->twitter_handle,
        ];
    }

    public function buildRobotsTxt(): string
    {
        $settings = $this->getSiteSettings();
        $baseUrl = rtrim($settings->site_url, '/');
        $lines = ['User-agent: *'];

        if ($settings->robots_allow_all) {
            $lines[] = 'Allow: /';
            $disallowPaths = array_filter(
                array_map('trim', preg_split('/\r?\n/', (string) $settings->robots_disallow_paths) ?: []),
            );
            foreach ($disallowPaths as $path) {
                $lines[] = "Disallow: {$path}";
            }
        } else {
            $lines[] = 'Disallow: /';
        }

        $lines[] = '';
        $lines[] = "Sitemap: {$baseUrl}/sitemap.xml";

        return implode("\n", $lines)."\n";
    }

    /**
     * @return list<array{loc: string, lastmod: string|null, changefreq: string, priority: string, images: list<string>}>
     */
    public function buildSitemapXmlEntries(): array
    {
        $data = $this->seoRepository->getSitemapData();
        $baseUrl = rtrim($data['settings']->site_url, '/');

        $entries = [];
        $seen = [];

        $appendEntry = function (
            string $path,
            ?string $lastmod,
            SitemapChangeFreq|string|null $freq,
            float $priority,
            array $images = [],
        ) use (&$entries, &$seen, $baseUrl): void {
            $loc = $this->resolveAbsoluteUrl($baseUrl, $path);
            if (isset($seen[$loc])) {
                return;
            }
            $seen[$loc] = true;

            $entries[] = [
                'loc' => $loc,
                'lastmod' => $lastmod,
                'changefreq' => $freq instanceof SitemapChangeFreq ? $freq->value : ($freq ?: SitemapChangeFreq::WEEKLY->value),
                'priority' => number_format($priority, 1, '.', ''),
                'images' => $images,
            ];
        };

        foreach ($data['pages'] as $page) {
            $appendEntry(
                $page->path,
                $page->updated_at?->toAtomString(),
                $page->sitemap_change_freq,
                (float) $page->sitemap_priority,
            );
        }

        foreach ($data['categories'] as $category) {
            $appendEntry(
                "/products?category={$category->slug}",
                $category->updated_at?->toAtomString(),
                $category->sitemap_change_freq,
                (float) $category->sitemap_priority,
            );
        }

        foreach ($data['products'] as $product) {
            $rawImages = array_filter([
                $product->thumbnail_url,
                ...$product->images->pluck('url')->all(),
            ]);
            $images = array_values(array_unique(array_map(
                fn (string $url): string => $this->resolveAbsoluteUrl($baseUrl, $url),
                $rawImages,
            )));

            $appendEntry(
                "/products/{$product->slug}",
                $product->updated_at?->toAtomString(),
                $product->sitemap_change_freq,
                (float) $product->sitemap_priority,
                $images,
            );
        }

        foreach ($data['customEntries'] as $custom) {
            $appendEntry(
                $custom->path,
                $custom->last_modified?->toAtomString(),
                $custom->change_freq ?? SitemapChangeFreq::MONTHLY,
                (float) $custom->priority,
            );
        }

        return $entries;
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function buildAdminSitemapRows(): array
    {
        $freqValue = static fn (SitemapChangeFreq|string|null $freq): string => $freq instanceof SitemapChangeFreq
            ? $freq->value
            : (string) ($freq ?: SitemapChangeFreq::WEEKLY->value);

        $pages = $this->seoRepository->listPageSeosOrdered();
        $categories = $this->seoRepository->listCategoriesOrdered();
        $products = $this->seoRepository->listProductsOrdered();
        $customEntries = $this->seoRepository->listCustomEntriesOrdered();

        return [
            ...$pages->map(static fn (PageSeo $page): array => [
                'id' => (string) $page->id,
                'type' => 'page',
                'label' => $page->title,
                'path' => $page->path,
                'includeInSitemap' => (bool) $page->include_in_sitemap,
                'priority' => (float) $page->sitemap_priority,
                'changeFreq' => $freqValue($page->sitemap_change_freq),
                'statusLabel' => $page->no_index ? 'NoIndex' : 'Index',
            ])->all(),
            ...$categories->map(static fn (Category $category): array => [
                'id' => (string) $category->id,
                'type' => 'category',
                'label' => $category->name,
                'path' => "/products?category={$category->slug}",
                'includeInSitemap' => (bool) $category->include_in_sitemap,
                'priority' => (float) $category->sitemap_priority,
                'changeFreq' => $freqValue($category->sitemap_change_freq),
                'statusLabel' => $category->is_active ? 'Active' : 'Hidden',
            ])->all(),
            ...$products->map(static fn (Product $product): array => [
                'id' => (string) $product->id,
                'type' => 'product',
                'label' => $product->name,
                'path' => "/products/{$product->slug}",
                'includeInSitemap' => (bool) $product->include_in_sitemap,
                'priority' => (float) $product->sitemap_priority,
                'changeFreq' => $freqValue($product->sitemap_change_freq),
                'statusLabel' => $product->status instanceof ProductStatus ? $product->status->value : (string) $product->status,
            ])->all(),
            ...$customEntries->map(static fn (CustomSitemapEntry $entry): array => [
                'id' => (string) $entry->id,
                'type' => 'custom',
                'label' => $entry->label ?: $entry->path,
                'path' => $entry->path,
                'includeInSitemap' => (bool) $entry->is_active,
                'priority' => (float) $entry->priority,
                'changeFreq' => $freqValue($entry->change_freq),
                'statusLabel' => $entry->is_active ? 'Active' : 'Disabled',
            ])->all(),
        ];
    }

    /**
     * @return list<array{path: string, label: string, group: string}>
     */
    public function listAvailableStorefrontRoutes(): array
    {
        $seen = [];
        $routes = [];

        $pushUnique = static function (array $item) use (&$seen, &$routes): void {
            if (! isset($seen[$item['path']])) {
                $seen[$item['path']] = true;
                $routes[] = $item;
            }
        };

        foreach ($this->seoRepository->listPageSeosOrdered() as $page) {
            $pushUnique(['path' => $page->path, 'label' => $page->title, 'group' => 'Page']);
        }

        foreach ($this->seoRepository->listActiveCategoriesForRoutes() as $category) {
            $pushUnique(['path' => "/products?category={$category->slug}", 'label' => $category->name, 'group' => 'Category']);
        }

        foreach ($this->seoRepository->listActiveProductsForRoutes() as $product) {
            $pushUnique(['path' => "/products/{$product->slug}", 'label' => $product->name, 'group' => 'Product']);
        }

        $pushUnique(['path' => '/products?featured=1', 'label' => 'Featured Collection', 'group' => 'Filter']);
        $pushUnique(['path' => '/products?marketplace=amazon', 'label' => 'Amazon Listed Products', 'group' => 'Filter']);
        $pushUnique(['path' => '/products?marketplace=flipkart', 'label' => 'Flipkart Listed Products', 'group' => 'Filter']);
        $pushUnique(['path' => '/products?sort=popular', 'label' => 'Most Popular Products', 'group' => 'Filter']);

        return $routes;
    }
}
