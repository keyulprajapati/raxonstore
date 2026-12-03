<?php

namespace App\Console\Commands;

use App\Models\Category;
use App\Models\CustomSitemapEntry;
use App\Models\MediaAsset;
use App\Models\PageSeo;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\RedirectClick;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use PDO;

class ImportNextjsDataCommand extends Command
{
    protected $signature = 'radiant:import-source {--sqlite=D:\Tech Stack\next\radiant-next\prisma\dev.db : Path to source Prisma SQLite database}';

    protected $description = 'Optional command to import existing records from a source Prisma SQLite database';

    public function handle(): int
    {
        $path = (string) $this->option('sqlite');
        if (! is_file($path)) {
            $this->error("Source SQLite file not found: {$path}");

            return self::FAILURE;
        }

        $pdo = new PDO('sqlite:'.$path);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

        $tables = $pdo->query("SELECT name FROM sqlite_master WHERE type='table'")->fetchAll(PDO::FETCH_COLUMN);
        if (empty($tables)) {
            $this->warn('Source SQLite database contains no tables (empty file). Nothing imported.');

            return self::SUCCESS;
        }

        DB::transaction(function () use ($pdo, $tables): void {
            if (in_array('User', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "User"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    User::firstOrCreate(
                        ['email' => strtolower((string) $row['email'])],
                        [
                            'name' => $row['name'],
                            'password' => Hash::make(bin2hex(random_bytes(16))),
                            'role' => $row['role'] ?? 'ADMIN',
                        ]
                    );
                }
            }

            if (in_array('SiteSetting', $tables, true)) {
                $row = $pdo->query('SELECT * FROM "SiteSetting" LIMIT 1')->fetch(PDO::FETCH_ASSOC);
                if ($row) {
                    SiteSetting::updateOrCreate(['setting_key' => 'default'], [
                        'brand_name' => $row['brandName'] ?? 'Radiant',
                        'tagline' => $row['tagline'] ?? '',
                        'header_cta_label' => $row['headerCtaLabel'] ?? 'Explore Catalog',
                        'header_cta_href' => $row['headerCtaHref'] ?? '/products',
                        'header_nav_links' => json_decode($row['headerNavLinks'] ?? '[]', true) ?: [],
                        'hero_badge' => $row['heroBadge'] ?? '',
                        'hero_title' => $row['heroTitle'] ?? '',
                        'hero_subtitle' => $row['heroSubtitle'] ?? '',
                        'hero_image_url' => $row['heroImageUrl'] ?? '/images/hero-workspace.jpg',
                        'hero_primary_cta_label' => $row['heroPrimaryCtaLabel'] ?? 'Explore Products',
                        'hero_primary_cta_href' => $row['heroPrimaryCtaHref'] ?? '/products',
                        'hero_secondary_cta_label' => $row['heroSecondaryCtaLabel'] ?? '',
                        'hero_secondary_cta_href' => $row['heroSecondaryCtaHref'] ?? '',
                        'site_url' => $row['siteUrl'] ?? config('app.url'),
                        'default_seo_title' => $row['defaultSeoTitle'] ?? 'Radiant',
                        'title_template' => $row['titleTemplate'] ?? '%s | Radiant',
                        'default_seo_description' => $row['defaultSeoDescription'] ?? '',
                        'default_og_image' => $row['defaultOgImage'] ?? '',
                        'twitter_handle' => $row['twitterHandle'] ?? '',
                        'robots_allow_all' => (bool) ($row['robotsAllowAll'] ?? true),
                        'robots_disallow_paths' => $row['robotsDisallowPaths'] ?? "/admin\n/api",
                        'footer_text' => $row['footerText'] ?? '',
                        'footer_notice' => $row['footerNotice'] ?? '',
                        'footer_catalog_links' => json_decode($row['footerCatalogLinks'] ?? '[]', true) ?: [],
                        'footer_quick_links' => json_decode($row['footerQuickLinks'] ?? '[]', true) ?: [],
                        'contact_email' => $row['contactEmail'] ?? 'support@radiant.in',
                        'amazon_store_url' => $row['amazonStoreUrl'] ?? '',
                        'flipkart_store_url' => $row['flipkartStoreUrl'] ?? '',
                    ]);
                }
            }

            if (in_array('PageSeo', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "PageSeo"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    PageSeo::updateOrCreate(['page_key' => $row['pageKey']], [
                        'path' => $row['path'],
                        'title' => $row['title'],
                        'seo_title' => $row['seoTitle'],
                        'seo_description' => $row['seoDescription'],
                        'seo_keywords' => $row['seoKeywords'] ?? '',
                        'og_title' => $row['ogTitle'] ?? '',
                        'og_description' => $row['ogDescription'] ?? '',
                        'og_image' => $row['ogImage'] ?? '',
                        'canonical_url' => $row['canonicalUrl'] ?? '',
                        'no_index' => (bool) ($row['noIndex'] ?? false),
                        'no_follow' => (bool) ($row['noFollow'] ?? false),
                        'structured_data_json' => $row['structuredDataJson'] ?? '',
                        'hero_headline' => $row['heroHeadline'] ?? '',
                        'hero_body' => $row['heroBody'] ?? '',
                        'include_in_sitemap' => (bool) ($row['includeInSitemap'] ?? true),
                        'sitemap_priority' => (float) ($row['sitemapPriority'] ?? 0.8),
                        'sitemap_change_freq' => $row['sitemapChangeFreq'] ?? 'weekly',
                    ]);
                }
            }

            $categoryMap = [];
            if (in_array('Category', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "Category"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    $cat = Category::updateOrCreate(['slug' => $row['slug']], [
                        'name' => $row['name'],
                        'description' => $row['description'] ?? '',
                        'image_url' => $row['imageUrl'] ?? '',
                        'seo_title' => $row['seoTitle'] ?? '',
                        'seo_description' => $row['seoDescription'] ?? '',
                        'include_in_sitemap' => (bool) ($row['includeInSitemap'] ?? true),
                        'sitemap_priority' => (float) ($row['sitemapPriority'] ?? 0.7),
                        'sitemap_change_freq' => $row['sitemapChangeFreq'] ?? 'weekly',
                        'sort_order' => (int) ($row['sortOrder'] ?? 0),
                        'is_active' => (bool) ($row['isActive'] ?? true),
                    ]);
                    $categoryMap[$row['id']] = $cat->id;
                }
            }

            $productMap = [];
            if (in_array('Product', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "Product"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    $product = Product::updateOrCreate(['slug' => $row['slug']], [
                        'name' => $row['name'],
                        'sku' => $row['sku'] ?: null,
                        'short_description' => $row['shortDescription'] ?? '',
                        'description' => $row['description'] ?? '',
                        'highlights' => json_decode($row['highlights'] ?? '[]', true) ?: [],
                        'specifications' => json_decode($row['specifications'] ?? '[]', true) ?: [],
                        'amazon_url' => $row['amazonUrl'] ?: null,
                        'flipkart_url' => $row['flipkartUrl'] ?: null,
                        'thumbnail_url' => $row['thumbnailUrl'],
                        'status' => $row['status'] ?? 'ACTIVE',
                        'is_featured' => (bool) ($row['isFeatured'] ?? false),
                        'sort_order' => (int) ($row['sortOrder'] ?? 0),
                        'category_id' => $categoryMap[$row['categoryId'] ?? ''] ?? null,
                        'seo_title' => $row['seoTitle'] ?? '',
                        'seo_description' => $row['seoDescription'] ?? '',
                        'seo_keywords' => $row['seoKeywords'] ?? '',
                        'og_image' => $row['ogImage'] ?? '',
                        'canonical_url' => $row['canonicalUrl'] ?? '',
                        'no_index' => (bool) ($row['noIndex'] ?? false),
                        'include_in_sitemap' => (bool) ($row['includeInSitemap'] ?? true),
                        'sitemap_priority' => (float) ($row['sitemapPriority'] ?? 0.9),
                        'sitemap_change_freq' => $row['sitemapChangeFreq'] ?? 'weekly',
                        'click_count' => (int) ($row['clickCount'] ?? 0),
                    ]);
                    $productMap[$row['id']] = $product->id;
                }
            }

            if (in_array('ProductImage', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "ProductImage"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    $pid = $productMap[$row['productId']] ?? null;
                    if ($pid) {
                        ProductImage::firstOrCreate(
                            ['product_id' => $pid, 'url' => $row['url']],
                            ['alt' => $row['alt'] ?? '', 'sort_order' => (int) ($row['sortOrder'] ?? 0)]
                        );
                    }
                }
            }

            if (in_array('CustomSitemapEntry', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "CustomSitemapEntry"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    CustomSitemapEntry::updateOrCreate(['path' => $row['path']], [
                        'label' => $row['label'] ?? '',
                        'priority' => (float) ($row['priority'] ?? 0.6),
                        'change_freq' => $row['changeFreq'] ?? 'monthly',
                        'is_active' => (bool) ($row['isActive'] ?? true),
                    ]);
                }
            }

            if (in_array('RedirectClick', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "RedirectClick"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    $pid = $productMap[$row['productId']] ?? null;
                    if ($pid) {
                        RedirectClick::create([
                            'product_id' => $pid,
                            'platform' => $row['platform'],
                            'target_url' => $row['targetUrl'],
                            'referrer' => $row['referrer'] ?? '',
                            'user_agent' => $row['userAgent'] ?? '',
                            'created_at' => $row['createdAt'] ?? now(),
                        ]);
                    }
                }
            }

            if (in_array('MediaAsset', $tables, true)) {
                foreach ($pdo->query('SELECT * FROM "MediaAsset"')->fetchAll(PDO::FETCH_ASSOC) as $row) {
                    MediaAsset::updateOrCreate(['url' => $row['url']], [
                        'filename' => $row['filename'],
                        'original_name' => $row['originalName'],
                        'mime_type' => $row['mimeType'],
                        'size_bytes' => (int) ($row['sizeBytes'] ?? 0),
                        'folder' => $row['folder'] ?? 'products',
                        'alt' => $row['alt'] ?? '',
                    ]);
                }
            }
        });

        $this->info('Source data import completed.');

        return self::SUCCESS;
    }
}
