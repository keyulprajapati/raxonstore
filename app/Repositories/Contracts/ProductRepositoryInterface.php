<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\DTOs\Catalog\ProductFilterData;
use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;

interface ProductRepositoryInterface
{
    public function paginate(ProductFilterData $filters): LengthAwarePaginator;

    /**
     * @return Collection<int, Product>
     */
    public function listActiveForExplorer(): Collection;

    public function findActiveBySlugWithDetails(string $slug): ?Product;

    /**
     * @return Collection<int, Product>
     */
    public function listRelatedActive(int $excludeId, int $limit = 3): Collection;

    /**
     * @return array{ALL: int, ACTIVE: int, DRAFT: int, ARCHIVED: int}
     */
    public function statusCounts(): array;

    /**
     * @param  list<int>  $ids
     */
    public function bulkUpdateStatus(array $ids, ProductStatus $status): int;
}
