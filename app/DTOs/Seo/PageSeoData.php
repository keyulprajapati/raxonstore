<?php

declare(strict_types=1);

namespace App\DTOs\Seo;

use App\Enums\SitemapChangeFreq;

final readonly class PageSeoData
{
    public function __construct(
        public ?int $id,
        public string $pageKey,
        public string $path,
        public string $title,
        public string $seoTitle,
        public string $seoDescription,
        public string $seoKeywords,
        public string $ogTitle,
        public string $ogDescription,
        public string $ogImage,
        public string $canonicalUrl,
        public bool $noIndex,
        public bool $noFollow,
        public ?string $structuredDataJson,
        public string $heroHeadline,
        public string $heroBody,
        public bool $includeInSitemap,
        public float $sitemapPriority,
        public SitemapChangeFreq $sitemapChangeFreq,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toPersistenceArray(): array
    {
        return [
            'page_key' => $this->pageKey,
            'path' => $this->path,
            'title' => $this->title,
            'seo_title' => $this->seoTitle,
            'seo_description' => $this->seoDescription,
            'seo_keywords' => $this->seoKeywords,
            'og_title' => $this->ogTitle,
            'og_description' => $this->ogDescription,
            'og_image' => $this->ogImage,
            'canonical_url' => $this->canonicalUrl,
            'no_index' => $this->noIndex,
            'no_follow' => $this->noFollow,
            'structured_data_json' => $this->structuredDataJson,
            'hero_headline' => $this->heroHeadline,
            'hero_body' => $this->heroBody,
            'include_in_sitemap' => $this->includeInSitemap,
            'sitemap_priority' => $this->sitemapPriority,
            'sitemap_change_freq' => $this->sitemapChangeFreq,
        ];
    }
}
