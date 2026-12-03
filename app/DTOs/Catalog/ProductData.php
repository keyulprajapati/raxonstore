<?php

declare(strict_types=1);

namespace App\DTOs\Catalog;

use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;

final readonly class ProductData
{
    /**
     * @param  list<string>  $highlights
     * @param  list<ProductSpecData>  $specifications
     * @param  list<ProductImageData>  $images
     */
    public function __construct(
        public string $name,
        public string $slug,
        public ?string $sku,
        public string $shortDescription,
        public string $description,
        public array $highlights,
        public array $specifications,
        public ?string $amazonUrl,
        public ?string $flipkartUrl,
        public string $thumbnailUrl,
        public array $images,
        public ProductStatus $status,
        public bool $isFeatured,
        public int $sortOrder,
        public ?int $categoryId,
        public string $seoTitle,
        public string $seoDescription,
        public string $seoKeywords,
        public string $ogImage,
        public string $canonicalUrl,
        public bool $noIndex,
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
            'name' => $this->name,
            'slug' => $this->slug,
            'sku' => $this->sku,
            'short_description' => $this->shortDescription,
            'description' => $this->description,
            'highlights' => $this->highlights,
            'specifications' => array_map(
                static fn (ProductSpecData $spec): array => [
                    'label' => $spec->label,
                    'value' => $spec->value,
                ],
                $this->specifications,
            ),
            'amazon_url' => $this->amazonUrl,
            'flipkart_url' => $this->flipkartUrl,
            'thumbnail_url' => $this->thumbnailUrl,
            'status' => $this->status,
            'is_featured' => $this->isFeatured,
            'sort_order' => $this->sortOrder,
            'category_id' => $this->categoryId,
            'seo_title' => $this->seoTitle !== '' ? $this->seoTitle : mb_substr($this->name, 0, 70),
            'seo_description' => $this->seoDescription !== '' ? $this->seoDescription : mb_substr($this->shortDescription, 0, 160),
            'seo_keywords' => $this->seoKeywords,
            'og_image' => $this->ogImage !== '' ? $this->ogImage : $this->thumbnailUrl,
            'canonical_url' => $this->canonicalUrl,
            'no_index' => $this->noIndex,
            'include_in_sitemap' => $this->includeInSitemap,
            'sitemap_priority' => $this->sitemapPriority,
            'sitemap_change_freq' => $this->sitemapChangeFreq,
        ];
    }
}
