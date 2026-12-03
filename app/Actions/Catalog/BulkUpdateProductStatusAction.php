<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\DTOs\Catalog\BulkProductStatusData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\CatalogEntityMutated;
use App\Repositories\Contracts\ProductRepositoryInterface;
use Illuminate\Support\Facades\DB;

final readonly class BulkUpdateProductStatusAction
{
    public function __construct(
        private ProductRepositoryInterface $productRepository,
    ) {}

    public function execute(BulkProductStatusData $data, ?int $userId): int
    {
        $count = DB::transaction(function () use ($data): int {
            return $this->productRepository->bulkUpdateStatus($data->ids, $data->status);
        });

        CatalogEntityMutated::dispatch(
            $userId,
            ActivityAction::UPDATE,
            ActivityEntity::PRODUCT,
            "Updated {$count} product(s) to status {$data->status->value}",
        );

        return $count;
    }
}
