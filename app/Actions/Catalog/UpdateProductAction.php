<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\DTOs\Catalog\ProductData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\CatalogEntityMutated;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

final readonly class UpdateProductAction
{
    public function __construct(
        private SyncProductImagesAction $syncImages,
    ) {}

    public function execute(Product $product, ProductData $data, ?int $userId): Product
    {
        $updated = DB::transaction(function () use ($product, $data): Product {
            $product->update($data->toPersistenceArray());
            $this->syncImages->execute($product, $data->images, $data->name);

            return $product->load(['images', 'category']);
        });

        CatalogEntityMutated::dispatch(
            $userId,
            ActivityAction::UPDATE,
            ActivityEntity::PRODUCT,
            'Updated product "'.mb_substr($updated->name, 0, 60).'"',
            (string) $updated->id,
        );

        return $updated;
    }
}
