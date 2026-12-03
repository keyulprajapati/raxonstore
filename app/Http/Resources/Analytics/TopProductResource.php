<?php

declare(strict_types=1);

namespace App\Http\Resources\Analytics;

use App\Enums\ProductStatus;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Product
 */
final class TopProductResource extends JsonResource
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
            'thumbnailUrl' => $this->thumbnail_url,
            'status' => $status,
            'amazonUrl' => $this->amazon_url,
            'flipkartUrl' => $this->flipkart_url,
            'clickCount' => (int) $this->click_count,
        ];
    }
}
