<?php

declare(strict_types=1);

namespace App\Repositories\Eloquent;

use App\DTOs\Catalog\ProductFilterData;
use App\Enums\MarketplacePlatform;
use App\Enums\ProductStatus;
use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use App\Support\StorefrontCache;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

final class EloquentProductRepository implements ProductRepositoryInterface
{
    public function paginate(ProductFilterData $filters): LengthAwarePaginator
    {
        $pageSize = min(2000, max(1, $filters->pageSize));

        $query = Product::query()->with(['category:id,name,slug']);

        if ($filters->includeImages) {
            $query->with(['images' => static fn ($q) => $q->orderBy('sort_order')]);
        }

        if ($filters->status !== '' && $filters->status !== 'ALL') {
            $query->where('status', $filters->status);
        }

        if ($filters->categoryId !== '' && $filters->categoryId !== 'ALL') {
            $query->where('category_id', $filters->categoryId);
        }

        if ($filters->categorySlug !== '' && $filters->categorySlug !== 'ALL') {
            $slug = $filters->categorySlug;
            $query->whereHas('category', static fn (Builder $q) => $q->where('slug', $slug));
        }

        if ($filters->featuredOnly) {
            $query->featured();
        }

        if ($filters->marketplace === MarketplacePlatform::AMAZON->value) {
            $query->whereNotNull('amazon_url')->where('amazon_url', '!=', '');
        } elseif ($filters->marketplace === MarketplacePlatform::FLIPKART->value) {
            $query->whereNotNull('flipkart_url')->where('flipkart_url', '!=', '');
        }

        if ($filters->sitemapFilter === 'INDEXED') {
            $query->where('include_in_sitemap', true);
        } elseif ($filters->sitemapFilter === 'EXCLUDED') {
            $query->where('include_in_sitemap', false);
        }

        if ($filters->q !== '') {
            $like = '%'.$filters->q.'%';
            $query->where(static function (Builder $sub) use ($like): void {
                $sub->where('name', 'like', $like)
                    ->orWhere('slug', 'like', $like)
                    ->orWhere('sku', 'like', $like)
                    ->orWhere('short_description', 'like', $like)
                    ->orWhere('seo_keywords', 'like', $like);
            });
        }

        match ($filters->sort) {
            'newest' => $query->orderByDesc('created_at'),
            'popular' => $query->orderByDesc('click_count')->orderBy('sort_order'),
            'name_asc' => $query->orderBy('name'),
            'name_desc' => $query->orderByDesc('name'),
            default => $query->orderBy('sort_order')->orderByDesc('created_at'),
        };

        return $query->paginate($pageSize, ['*'], 'page', max(1, $filters->page));
    }

    public function listActiveForExplorer(): Collection
    {
        return Product::query()
            ->with('category:id,name,slug')
            ->active()
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->get([
                'id',
                'name',
                'slug',
                'short_description',
                'amazon_url',
                'flipkart_url',
                'thumbnail_url',
                'is_featured',
                'sku',
                'seo_keywords',
                'click_count',
                'sort_order',
                'category_id',
                'created_at',
            ]);
    }

    public function findActiveBySlugWithDetails(string $slug): ?Product
    {
        return Product::query()
            ->with(['category', 'images' => static fn ($q) => $q->orderBy('sort_order')])
            ->active()
            ->where('slug', $slug)
            ->first();
    }

    public function listRelatedActive(int $excludeId, int $limit = 3): Collection
    {
        return Product::query()
            ->with('category:id,name,slug')
            ->active()
            ->where('id', '!=', $excludeId)
            ->orderBy('sort_order')
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    public function statusCounts(): array
    {
        $counts = Product::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        return [
            'ALL' => (int) $counts->sum(),
            'ACTIVE' => (int) ($counts[ProductStatus::ACTIVE->value] ?? 0),
            'DRAFT' => (int) ($counts[ProductStatus::DRAFT->value] ?? 0),
            'ARCHIVED' => (int) ($counts[ProductStatus::ARCHIVED->value] ?? 0),
        ];
    }

    public function bulkUpdateStatus(array $ids, ProductStatus $status): int
    {
        $updated = Product::query()
            ->whereIn('id', $ids)
            ->update(['status' => $status->value]);

        StorefrontCache::flushCatalog();

        return $updated;
    }
}
