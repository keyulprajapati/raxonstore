<?php

declare(strict_types=1);

namespace App\DTOs\Seo;

use App\Enums\SitemapChangeFreq;

final readonly class SitemapControlData
{
    public function __construct(
        public string $type,
        public int $id,
        public bool $includeInSitemap,
        public ?float $priority,
        public ?SitemapChangeFreq $changeFreq,
    ) {}
}
