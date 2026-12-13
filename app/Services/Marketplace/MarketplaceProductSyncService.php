<?php

declare(strict_types=1);

namespace App\Services\Marketplace;

use App\DTOs\Marketplace\SyncedMarketplaceProductData;
use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;
use App\Models\Category;
use App\Models\MarketplaceConnection;
use App\Models\MarketplaceSyncLog;
use App\Models\Product;
use App\Models\ProductImage;
use App\Support\StorefrontCache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class MarketplaceProductSyncService
{
    public function __construct(
        private readonly AmazonSpApiService $amazonService,
    ) {}

    public function ensureConnectionsExist(): void
    {
        MarketplaceConnection::query()->firstOrCreate(
            ['platform' => 'AMAZON'],
            [
                'enabled' => false,
                'auto_sync_frequency' => 'daily',
                'default_import_status' => 'ACTIVE',
            ]
        );
    }

    /**
     * @return array{ok: bool, message: string}
     */
    public function testConnection(string $platform): array
    {
        $this->ensureConnectionsExist();
        $connection = MarketplaceConnection::query()->where('platform', strtoupper($platform))->firstOrFail();
        $creds = $connection->resolvedCredentials();

        return match ($connection->platform) {
            'AMAZON' => $this->amazonService->testConnection($creds),
            default => ['ok' => false, 'message' => 'Unsupported platform.'],
        };
    }

    public function syncPlatform(string $platform, string $triggeredBy = 'manual', bool $respectSchedule = false): ?MarketplaceSyncLog
    {
        $this->ensureConnectionsExist();
        $normalized = strtoupper($platform);
        $connection = MarketplaceConnection::query()->where('platform', $normalized)->firstOrFail();

        if ($respectSchedule && ! $this->shouldRunScheduled($connection)) {
            return null;
        }

        $log = MarketplaceSyncLog::query()->create([
            'platform' => $normalized,
            'triggered_by' => $triggeredBy,
            'status' => 'RUNNING',
            'started_at' => now(),
        ]);

        try {
            if (! $connection->hasRequiredCredentials()) {
                throw new \RuntimeException("{$normalized} API credentials are not configured.");
            }

            $creds = $connection->resolvedCredentials();
            $fetched = match ($normalized) {
                'AMAZON' => $this->amazonService->fetchProducts($creds),
                default => throw new \RuntimeException("Unsupported platform: {$normalized}"),
            };

            $counts = $this->upsertProducts($fetched, $connection);

            $log->update([
                'status' => 'SUCCESS',
                'fetched_count' => count($fetched),
                'created_count' => $counts['created'],
                'updated_count' => $counts['updated'],
                'skipped_count' => $counts['skipped'],
                'finished_at' => now(),
            ]);

            $connection->update([
                'last_synced_at' => now(),
                'last_status' => 'SUCCESS',
                'last_summary' => [
                    'fetched' => count($fetched),
                    'created' => $counts['created'],
                    'updated' => $counts['updated'],
                    'skipped' => $counts['skipped'],
                ],
            ]);
        } catch (Throwable $e) {
            Log::error("Marketplace sync failed for {$normalized}", [
                'triggered_by' => $triggeredBy,
                'error' => $e->getMessage(),
            ]);

            $log->update([
                'status' => 'FAILED',
                'error_message' => $e->getMessage(),
                'finished_at' => now(),
            ]);

            $connection->update([
                'last_synced_at' => now(),
                'last_status' => 'FAILED',
                'last_summary' => ['error' => $e->getMessage()],
            ]);
        }

        return $log->fresh();
    }

    private function shouldRunScheduled(MarketplaceConnection $connection): bool
    {
        if (! $connection->enabled || ! $connection->hasRequiredCredentials()) {
            return false;
        }

        if ($connection->auto_sync_frequency === 'manual') {
            return false;
        }

        if (! $connection->last_synced_at) {
            return true;
        }

        return match ($connection->auto_sync_frequency) {
            'hourly' => $connection->last_synced_at->lte(now()->subMinutes(55)),
            'daily' => $connection->last_synced_at->lte(now()->subHours(23)),
            default => false,
        };
    }

    /**
     * @param  list<SyncedMarketplaceProductData>  $items
     * @return array{created: int, updated: int, skipped: int}
     */
    private function upsertProducts(array $items, MarketplaceConnection $connection): array
    {
        $created = 0;
        $updated = 0;
        $skipped = 0;
        $defaultCategoryId = $this->resolveDefaultCategoryId();
        $defaultStatus = $connection->default_import_status === 'ACTIVE'
            ? ProductStatus::ACTIVE
            : ProductStatus::DRAFT;

        DB::transaction(function () use ($items, $connection, $defaultCategoryId, $defaultStatus, &$created, &$updated, &$skipped): void {
            $syncedProductIds = [];

            foreach ($items as $item) {
                $product = $this->findExistingProduct($item);

                if ($product) {
                    $categoryId = $product->category_id
                        ?? $this->resolveCategoryId($item->categoryName, $defaultCategoryId);
                    $this->updateExistingProduct($product, $item, $categoryId);
                    $this->backfillCategoryImage($categoryId, $item->thumbnailUrl);
                    $syncedProductIds[] = $product->id;
                    $updated++;
                    continue;
                }

                if ($item->name === '' || ! $item->inStock) {
                    $skipped++;
                    continue;
                }

                $categoryId = $this->resolveCategoryId($item->categoryName, $defaultCategoryId);
                $newProduct = $this->createNewProduct($item, $categoryId, $defaultStatus, $connection->platform);
                $this->backfillCategoryImage($categoryId, $item->thumbnailUrl);
                $syncedProductIds[] = $newProduct->id;
                $created++;
            }

            if ($connection->platform === 'AMAZON' && $items !== []) {
                Product::query()
                    ->where('status', ProductStatus::ACTIVE->value)
                    ->where(function ($q): void {
                        $q->whereNotNull('amazon_asin')
                            ->orWhereNotNull('amazon_url');
                    })
                    ->when($syncedProductIds !== [], fn ($q) => $q->whereNotIn('id', $syncedProductIds))
                    ->update(['status' => ProductStatus::DRAFT->value]);
            }
        });

        StorefrontCache::flushCatalog();

        return [
            'created' => $created,
            'updated' => $updated,
            'skipped' => $skipped,
        ];
    }

    private function findExistingProduct(SyncedMarketplaceProductData $item): ?Product
    {
        if ($item->platform === 'AMAZON' && $item->externalId !== '') {
            $byAsin = Product::query()->where('amazon_asin', $item->externalId)->first();
            if ($byAsin) {
                return $byAsin;
            }
        }

        if ($item->sku !== '') {
            $bySku = Product::query()->where('sku', $item->sku)->first();
            if ($bySku) {
                return $bySku;
            }
        }

        if ($item->marketplaceUrl !== '') {
            return Product::query()->where('amazon_url', $item->marketplaceUrl)->first();
        }

        return null;
    }

    private function updateExistingProduct(
        Product $product,
        SyncedMarketplaceProductData $item,
        int $categoryId,
    ): void {
        $updates = [];

        if (! $product->amazon_asin && $item->externalId !== '') {
            $updates['amazon_asin'] = $item->externalId;
        }
        if (! $product->amazon_url && $item->marketplaceUrl !== '') {
            $updates['amazon_url'] = $item->marketplaceUrl;
        }
        if (! $item->inStock && $product->status === ProductStatus::ACTIVE) {
            $updates['status'] = ProductStatus::DRAFT;
        }
        if ($product->category_id === null) {
            $updates['category_id'] = $categoryId;
        }

        if ((! $product->thumbnail_url || $product->thumbnail_url === '/images/placeholder-product.png') && $item->thumbnailUrl) {
            $updates['thumbnail_url'] = $item->thumbnailUrl;
        }
        if (! $product->short_description && $item->shortDescription) {
            $updates['short_description'] = $item->shortDescription;
        }
        if (! $product->description && $item->description) {
            $updates['description'] = $item->description;
        }
        if (empty($product->highlights) && $item->highlights !== []) {
            $updates['highlights'] = $item->highlights;
        }

        if ($updates !== []) {
            $product->update($updates);
        }

        if ($item->galleryUrls !== [] && $product->images()->count() === 0) {
            foreach ($item->galleryUrls as $index => $url) {
                ProductImage::query()->create([
                    'product_id' => $product->id,
                    'url' => $url,
                    'alt' => $product->name,
                    'sort_order' => $index,
                ]);
            }
        }
    }

    private function createNewProduct(
        SyncedMarketplaceProductData $item,
        int $categoryId,
        ProductStatus $status,
        string $platform,
    ): Product {
        $slug = $this->uniqueSlug($item->name, $item->sku);

        $product = Product::query()->create([
            'name' => $item->name,
            'slug' => $slug,
            'sku' => $item->sku !== '' ? $item->sku : null,
            'amazon_asin' => $platform === 'AMAZON' ? $item->externalId : null,
            'short_description' => $item->shortDescription,
            'description' => $item->description,
            'highlights' => $item->highlights !== [] ? $item->highlights : null,
            'amazon_url' => $platform === 'AMAZON' ? $item->marketplaceUrl : null,
            'thumbnail_url' => $item->thumbnailUrl ?: '/images/placeholder-product.png',
            'status' => $status,
            'is_featured' => false,
            'sort_order' => 0,
            'category_id' => $categoryId,
            'no_index' => false,
            'include_in_sitemap' => true,
            'sitemap_priority' => 0.8,
            'sitemap_change_freq' => SitemapChangeFreq::WEEKLY,
        ]);

        foreach ($item->galleryUrls as $index => $url) {
            ProductImage::query()->create([
                'product_id' => $product->id,
                'url' => $url,
                'alt' => $product->name,
                'sort_order' => $index,
            ]);
        }

        return $product;
    }

    private function backfillCategoryImage(int $categoryId, ?string $thumbnailUrl): void
    {
        if (! $thumbnailUrl || $thumbnailUrl === '/images/placeholder-product.png') {
            return;
        }

        Category::query()
            ->where('id', $categoryId)
            ->where(function ($q): void {
                $q->whereNull('image_url')->orWhere('image_url', '');
            })
            ->update(['image_url' => $thumbnailUrl]);
    }

    private function resolveCategoryId(?string $categoryName, int $fallbackCategoryId): int
    {
        if ($categoryName === null || trim($categoryName) === '') {
            return $fallbackCategoryId;
        }

        $name = trim($categoryName);
        $slug = Str::slug($name);
        if ($slug === '') {
            return $fallbackCategoryId;
        }

        return Category::query()->firstOrCreate(
            ['slug' => $slug],
            [
                'name' => $name,
                'is_active' => true,
                'sitemap_change_freq' => SitemapChangeFreq::WEEKLY,
            ]
        )->id;
    }

    private function resolveDefaultCategoryId(): int
    {
        $existing = Category::query()->orderBy('sort_order')->orderBy('id')->first();
        if ($existing) {
            return $existing->id;
        }

        return Category::query()->create([
            'name' => 'General',
            'slug' => 'general',
            'is_active' => true,
            'sitemap_change_freq' => SitemapChangeFreq::WEEKLY,
        ])->id;
    }

    private function uniqueSlug(string $name, string $sku): string
    {
        $base = Str::slug($name) ?: Str::slug($sku) ?: 'product';
        $slug = $base;
        $counter = 1;

        while (Product::query()->where('slug', $slug)->exists()) {
            $slug = "{$base}-{$counter}";
            $counter++;
        }

        return $slug;
    }
}
