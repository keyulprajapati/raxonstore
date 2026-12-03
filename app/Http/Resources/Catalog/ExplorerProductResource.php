<?php

declare(strict_types=1);

namespace App\Http\Resources\Catalog;

use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Product
 */
final class ExplorerProductResource extends JsonResource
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
            'shortDescription' => $this->short_description ?? '',
            'amazonUrl' => $this->amazon_url,
            'flipkartUrl' => $this->flipkart_url,
            'thumbnailUrl' => $this->thumbnail_url,
            'isFeatured' => (bool) $this->is_featured,
            'sku' => $this->sku,
            'seoKeywords' => $this->seo_keywords ?? '',
            'clickCount' => (int) $this->click_count,
            'sortOrder' => (int) $this->sort_order,
            'createdAt' => $this->created_at?->toISOString() ?? '',
            'category' => $this->category ? [
                'name' => $this->category->name,
                'slug' => $this->category->slug,
            ] : null,
        ];
    }
}
