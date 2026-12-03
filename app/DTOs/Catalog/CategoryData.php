<?php

declare(strict_types=1);

namespace App\DTOs\Catalog;

use App\Enums\SitemapChangeFreq;

final readonly class CategoryData
{
    public function __construct(
        public string $name,
        public string $slug,
        public ?string $description,
        public string $imageUrl,
        public string $seoTitle,
        public string $seoDescription,
        public bool $includeInSitemap,
        public float $sitemapPriority,
        public SitemapChangeFreq $sitemapChangeFreq,
        public int $sortOrder,
        public bool $isActive,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toPersistenceArray(): array
    {
        return [
            'name' => $this->name,
            'slug' => $this->slug,
            'description' => $this->description,
            'image_url' => $this->imageUrl,
            'seo_title' => $this->seoTitle,
            'seo_description' => $this->seoDescription,
            'include_in_sitemap' => $this->includeInSitemap,
            'sitemap_priority' => $this->sitemapPriority,
            'sitemap_change_freq' => $this->sitemapChangeFreq,
            'sort_order' => $this->sortOrder,
            'is_active' => $this->isActive,
        ];
    }
}
