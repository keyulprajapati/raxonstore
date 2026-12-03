<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\DTOs\Catalog\ProductImageData;
use App\Models\Product;

final class SyncProductImagesAction
{
    /**
     * @param  list<ProductImageData>  $images
     */
    public function execute(Product $product, array $images, string $fallbackAlt): void
    {
        $product->images()->delete();

        foreach ($images as $index => $image) {
            $product->images()->create([
                'url' => $image->url,
                'alt' => $image->alt !== '' ? $image->alt : $fallbackAlt,
                'sort_order' => $index,
            ]);
        }
    }
}
