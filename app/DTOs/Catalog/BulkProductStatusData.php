<?php

declare(strict_types=1);

namespace App\DTOs\Catalog;

use App\Enums\ProductStatus;

final readonly class BulkProductStatusData
{
    /**
     * @param  list<int>  $ids
     */
    public function __construct(
        public array $ids,
        public ProductStatus $status,
    ) {}
}
