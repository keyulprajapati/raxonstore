<?php

declare(strict_types=1);

namespace App\Http\Resources\Analytics;

use App\Enums\MarketplacePlatform;
use App\Models\RedirectClick;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin RedirectClick
 */
final class RedirectClickResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $platform = $this->platform instanceof MarketplacePlatform
            ? $this->platform->value
            : (string) $this->platform;

        return [
            'id' => (string) $this->id,
            'platform' => $platform,
            'createdAt' => $this->created_at?->toISOString() ?? '',
            'product' => [
                'id' => (string) $this->product->id,
                'name' => $this->product->name,
            ],
        ];
    }
}
