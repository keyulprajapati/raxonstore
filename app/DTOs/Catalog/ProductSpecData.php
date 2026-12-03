<?php

declare(strict_types=1);

namespace App\DTOs\Catalog;

final readonly class ProductSpecData
{
    public function __construct(
        public string $label,
        public string $value,
    ) {}
}
