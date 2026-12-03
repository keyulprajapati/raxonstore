<?php

declare(strict_types=1);

namespace App\DTOs\Seo;

final readonly class NavLinkData
{
    public function __construct(
        public string $label,
        public string $href,
    ) {}
}
