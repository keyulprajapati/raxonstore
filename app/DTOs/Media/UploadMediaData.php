<?php

declare(strict_types=1);

namespace App\DTOs\Media;

use Illuminate\Http\UploadedFile;

final readonly class UploadMediaData
{
    public function __construct(
        public UploadedFile $file,
        public string $folder,
        public string $alt,
        public ?int $userId,
    ) {}
}
