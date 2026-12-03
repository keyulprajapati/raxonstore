<?php

declare(strict_types=1);

namespace App\Http\Resources\Catalog;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Product
 */
final class AdminProductRowResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $status = $this->status instanceof ProductStatus
            ? $this->status->value
            : (string) $this->status;

        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'thumbnailUrl' => $this->thumbnail_url,
            'status' => $status,
            'isFeatured' => (bool) $this->is_featured,
            'amazonUrl' => $this->amazon_url,
            'flipkartUrl' => $this->flipkart_url,
            'includeInSitemap' => (bool) $this->include_in_sitemap,
            'clickCount' => (int) $this->click_count,
            'updatedAt' => $this->updated_at?->toISOString() ?? '',
            'category' => $this->category ? [
                'id' => (string) $this->category->id,
                'name' => $this->category->name,
            ] : null,
        ];
    }
}
