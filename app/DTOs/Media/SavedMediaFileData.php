<?php

declare(strict_types=1);

namespace App\DTOs\Media;

final readonly class SavedMediaFileData
{
    public function __construct(
        public string $filename,
        public string $originalName,
        public string $mimeType,
        public int $sizeBytes,
        public string $url,
        public string $folder,
    ) {}
}
