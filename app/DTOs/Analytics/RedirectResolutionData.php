<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

final readonly class RedirectResolutionData
{
    public function __construct(
        public string $url,
        public bool $external,
    ) {}
}
