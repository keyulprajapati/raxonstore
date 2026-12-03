<?php

declare(strict_types=1);

namespace App\Http\Resources\Catalog;

use App\Enums\SitemapChangeFreq;
use App\Models\Category;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Category
 */
final class CategoryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $freq = $this->sitemap_change_freq instanceof SitemapChangeFreq
            ? $this->sitemap_change_freq->value
            : (string) $this->sitemap_change_freq;

        return [
            'id' => (string) $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description ?? '',
            'imageUrl' => $this->image_url ?? '',
            'seoTitle' => $this->seo_title ?? '',
            'seoDescription' => $this->seo_description ?? '',
            'includeInSitemap' => (bool) $this->include_in_sitemap,
            'sitemapPriority' => (float) $this->sitemap_priority,
            'sitemapChangeFreq' => $freq,
            'sortOrder' => (int) $this->sort_order,
            'isActive' => (bool) $this->is_active,
            'productCount' => (int) ($this->products_count ?? 0),
        ];
    }
}
