<?php

declare(strict_types=1);

namespace App\Services\Catalog;

use App\DTOs\Catalog\ProductFilterData;
use App\Enums\ProductStatus;
use App\Models\Category;
use App\Models\Product;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

final readonly class ProductQueryService
{
    public function __construct(
        private ProductRepositoryInterface $productRepository,
    ) {}

    public function paginate(ProductFilterData $filters): LengthAwarePaginator
    {
        return $this->productRepository->paginate($filters);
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
        return Category::query()
            ->active()
            ->whereHas('products', static fn ($q) => $q->active())
            ->withCount(['products' => static fn ($q) => $q->active()])
            ->addSelect([
                'fallback_image_url' => Product::query()
                    ->select('thumbnail_url')
                    ->whereColumn('category_id', 'categories.id')
                    ->where('status', ProductStatus::ACTIVE->value)
                    ->whereNotNull('thumbnail_url')
                    ->where('thumbnail_url', '!=', '')
                    ->where('thumbnail_url', '!=', '/images/placeholder-product.png')
                    ->orderByDesc('is_featured')
                    ->orderBy('sort_order')
                    ->orderBy('id')
                    ->limit(1),
            ])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();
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
