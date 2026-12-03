<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\CatalogEntityMutated;
use App\Models\Product;
use Illuminate\Support\Facades\DB;

final class DeleteProductAction
{
    public function execute(Product $product, ?int $userId): void
    {
        $id = (string) $product->id;
        $name = $product->name;

        DB::transaction(static function () use ($product): void {
            $product->delete();
        });

        CatalogEntityMutated::dispatch(
            $userId,
            ActivityAction::DELETE,
            ActivityEntity::PRODUCT,
            'Deleted product "'.mb_substr($name, 0, 60).'"',
            $id,
        );
    }
}
