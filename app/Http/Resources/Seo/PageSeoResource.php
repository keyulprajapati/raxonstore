<?php

declare(strict_types=1);

namespace App\Http\Resources\Seo;

use App\Enums\SitemapChangeFreq;
use App\Models\PageSeo;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin PageSeo
 */
final class PageSeoResource extends JsonResource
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
            'page_key' => $this->page_key,
            'path' => $this->path,
            'title' => $this->title,
            'seo_title' => $this->seo_title,
            'seo_description' => $this->seo_description,
            'seo_keywords' => $this->seo_keywords ?? '',
            'og_title' => $this->og_title ?? '',
            'og_description' => $this->og_description ?? '',
            'og_image' => $this->og_image ?? '',
            'canonical_url' => $this->canonical_url ?? '',
            'no_index' => (bool) $this->no_index,
            'no_follow' => (bool) $this->no_follow,
            'hero_headline' => $this->hero_headline ?? '',
            'hero_body' => $this->hero_body ?? '',
            'include_in_sitemap' => (bool) $this->include_in_sitemap,
            'sitemap_priority' => (float) $this->sitemap_priority,
            'sitemap_change_freq' => $freq,
        ];
    }
}
