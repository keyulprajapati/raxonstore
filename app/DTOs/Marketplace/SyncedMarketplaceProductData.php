<?php

declare(strict_types=1);

namespace App\DTOs\Marketplace;

final readonly class SyncedMarketplaceProductData
{
    /**
     * @param  list<string>  $highlights
     * @param  list<string>  $galleryUrls
     */
    public function __construct(
        public string $platform,
        public string $sku,
        public string $externalId,
        public string $name,
        public ?string $shortDescription,
        public ?string $description,
        public array $highlights,
        public string $marketplaceUrl,
        public ?string $thumbnailUrl,
        public array $galleryUrls = [],
        public ?string $categoryName = null,
        public bool $inStock = true,
    ) {}
}
