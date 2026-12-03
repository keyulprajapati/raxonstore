<?php

declare(strict_types=1);

namespace App\DTOs\Seo;

use App\Enums\SitemapChangeFreq;

final readonly class CustomSitemapEntryData
{
    public function __construct(
        public string $path,
        public string $label,
        public float $priority,
        public SitemapChangeFreq $changeFreq,
        public bool $isActive,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toPersistenceArray(): array
    {
        return [
            'path' => $this->path,
            'label' => $this->label,
            'priority' => $this->priority,
            'change_freq' => $this->changeFreq,
            'is_active' => $this->isActive,
        ];
    }
}
