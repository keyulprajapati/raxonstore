<?php

declare(strict_types=1);

namespace App\Http\Resources\Catalog;

use App\Models\ProductImage;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin ProductImage
 */
final class ProductImageResource extends JsonResource
{
    /**
     * @return array{id: string, url: string, alt: string}
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'url' => $this->url,
            'alt' => $this->alt ?? '',
        ];
    }
}
