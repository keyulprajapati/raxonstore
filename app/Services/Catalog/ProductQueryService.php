<?php

declare(strict_types=1);

namespace App\Services\Catalog;

use App\DTOs\Catalog\ProductFilterData;
use App\Enums\ProductStatus;
use App\Http\Resources\Catalog\CategorySummaryResource;
use App\Http\Resources\Catalog\ExplorerProductResource;
use App\Models\Category;
use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use App\Support\StorefrontCache;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Http\Request;

final readonly class ProductQueryService
{
    public function __construct(
        private ProductRepositoryInterface $productRepository,
    ) {}

    public function paginate(ProductFilterData $filters): LengthAwarePaginator
    {
        return $this->productRepository->paginate($filters);
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function listCachedExplorerProducts(Request $request): array
    {
        return StorefrontCache::rememberExplorerProducts(
            fn (): array => ExplorerProductResource::collection(
                $this->productRepository->listActiveForExplorer(),
            )->resolve($request),
        );
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function listCachedCategorySummaries(Request $request): array
    {
        return StorefrontCache::rememberCategoriesSummary(
            fn (): array => CategorySummaryResource::collection(
                $this->listActiveCategoriesWithCount(),
            )->resolve($request),
        );
    }

    public function findActiveBySlugOrFail(string $slug): Product
    {
        $product = $this->productRepository->findActiveBySlugWithDetails($slug);

        if ($product === null) {
            abort(404);
        }

        return $product;
    }

    /**
     * @return Collection<int, Product>
     */
    public function listRelatedActive(int $excludeId, int $limit = 3): Collection
    {
        return $this->productRepository->listRelatedActive($excludeId, $limit);
    }

    /**
     * @return array{ALL: int, ACTIVE: int, DRAFT: int, ARCHIVED: int}
     */
    public function statusCounts(): array
    {
        return $this->productRepository->statusCounts();
    }

    /**
     * @return Collection<int, Category>
     */
    public function listActiveCategoriesWithCount(): Collection
    {
        $counts = Product::query()
            ->where('status', ProductStatus::ACTIVE->value)
            ->whereNotNull('category_id')
            ->selectRaw('category_id, COUNT(*) as aggregate')
            ->groupBy('category_id')
            ->pluck('aggregate', 'category_id');

        if ($counts->isEmpty()) {
            return new Collection;
        }

        $categories = Category::query()
            ->active()
            ->whereIn('id', $counts->keys()->all())
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name', 'slug', 'description', 'image_url']);

        $missingImageCategoryIds = $categories
            ->filter(static fn (Category $c): bool => $c->image_url === null || $c->image_url === '')
            ->pluck('id')
            ->all();

        $fallbackByCategory = [];
        if ($missingImageCategoryIds !== []) {
            $rows = Product::query()
                ->whereIn('category_id', $missingImageCategoryIds)
                ->where('status', ProductStatus::ACTIVE->value)
                ->whereNotNull('thumbnail_url')
                ->where('thumbnail_url', '!=', '')
                ->where('thumbnail_url', '!=', '/images/placeholder-product.png')
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['category_id', 'thumbnail_url']);

            foreach ($rows as $row) {
                if (! isset($fallbackByCategory[$row->category_id])) {
                    $fallbackByCategory[$row->category_id] = $row->thumbnail_url;
                }
            }
        }

        foreach ($categories as $category) {
            $category->setAttribute('products_count', (int) ($counts[$category->id] ?? 0));
            $category->setAttribute('fallback_image_url', $fallbackByCategory[$category->id] ?? null);
        }

        return $categories;
    }

    /**
     * @return Collection<int, Category>
     */
    public function listAllCategoriesWithCount(): Collection
    {
        return Category::query()
            ->withCount('products')
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();
    }

    /**
     * @return Collection<int, Category>
     */
    public function listCategoryOptions(): Collection
    {
        return Category::query()
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    /**
     * @return array<string, mixed>
     */
    public function defaultFormValues(?string $defaultCategoryId = null): array
    {
        return [
            'name' => '',
            'slug' => '',
            'sku' => '',
            'short_description' => '',
            'description' => '',
            'highlights' => [],
            'specifications' => [['label' => 'Brand', 'value' => 'Radiant']],
            'amazon_url' => '',
            'flipkart_url' => '',
            'thumbnail_url' => '/images/raxon/school-stationery/adjustable-study-table-green.png',
            'images' => [],
            'status' => 'ACTIVE',
            'is_featured' => false,
            'sort_order' => 0,
            'category_id' => $defaultCategoryId ?? '',
            'seo_title' => '',
            'seo_description' => '',
            'seo_keywords' => '',
            'og_image' => '',
            'canonical_url' => '',
            'no_index' => false,
            'include_in_sitemap' => true,
            'sitemap_priority' => 0.9,
            'sitemap_change_freq' => 'weekly',
        ];
    }
}
