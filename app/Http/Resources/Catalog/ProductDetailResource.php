<?php

declare(strict_types=1);

namespace App\Http\Resources\Catalog;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Product
 */
final class ProductDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'shortDescription' => $this->short_description ?? '',
            'description' => $this->description ?? '',
            'highlights' => $this->highlights ?? [],
            'specifications' => $this->specifications ?? [],
            'amazonUrl' => $this->amazon_url,
            'flipkartUrl' => $this->flipkart_url,
            'thumbnailUrl' => $this->thumbnail_url,
            'isFeatured' => (bool) $this->is_featured,
            'seoDescription' => $this->seo_description ?? '',
            'category' => $this->category ? [
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ] : null,
            'images' => ProductImageResource::collection($this->images)->resolve($request),
        ];
    }
}
