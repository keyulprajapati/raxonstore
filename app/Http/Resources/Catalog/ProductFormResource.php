<?php

declare(strict_types=1);

namespace App\Http\Resources\Catalog;

use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Product
 */
final class ProductFormResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $status = $this->status instanceof ProductStatus
            ? $this->status->value
            : (string) $this->status;

        $freq = $this->sitemap_change_freq instanceof SitemapChangeFreq
            ? $this->sitemap_change_freq->value
            : (string) $this->sitemap_change_freq;

        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku ?? '',
            'short_description' => $this->short_description ?? '',
            'description' => $this->description ?? '',
            'highlights' => $this->highlights ?? [],
            'specifications' => $this->specifications ?? [],
            'amazon_url' => $this->amazon_url ?? '',
            'flipkart_url' => $this->flipkart_url ?? '',
            'thumbnail_url' => $this->thumbnail_url,
            'images' => $this->images->map(static fn($img): array => [
                'url' => $img->url,
                'alt' => $img->alt ?? '',
            ])->values()->all(),
            'status' => $status,
            'is_featured' => (bool) $this->is_featured,
            'sort_order' => (int) $this->sort_order,
            'category_id' => $this->category_id ? (string) $this->category_id : '',
            'seo_title' => $this->seo_title ?? '',
            'seo_description' => $this->seo_description ?? '',
            'seo_keywords' => $this->seo_keywords ?? '',
            'og_image' => $this->og_image ?? '',
            'canonical_url' => $this->canonical_url ?? '',
            'no_index' => (bool) $this->no_index,
            'include_in_sitemap' => (bool) $this->include_in_sitemap,
            'sitemap_priority' => (float) $this->sitemap_priority,
            'sitemap_change_freq' => $freq,
        ];
    }
}
