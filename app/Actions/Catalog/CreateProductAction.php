<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\DTOs\Catalog\ProductData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\CatalogEntityMutated;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

final readonly class CreateProductAction
{
    public function __construct(
        private SyncProductImagesAction $syncImages,
    ) {}

    public function execute(ProductData $data, ?int $userId): Product
    {
        $product = DB::transaction(function () use ($data): Product {
            $product = Product::create($data->toPersistenceArray());
            $this->syncImages->execute($product, $data->images, $data->name);

            return $product->load(['images', 'category']);
        });

        CatalogEntityMutated::dispatch(
            $userId,
            ActivityAction::CREATE,
            ActivityEntity::PRODUCT,
            'Created product "'.mb_substr($product->name, 0, 60).'"',
            (string) $product->id,
        );

        return $product;
    }
}
