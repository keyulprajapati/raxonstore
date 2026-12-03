<?php

declare(strict_types=1);

namespace App\DTOs\Catalog;

final readonly class ProductImageData
{
    public function __construct(
        public string $url,
        public string $alt,
    ) {}
}
