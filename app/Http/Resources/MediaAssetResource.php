<?php

declare(strict_types=1);

namespace App\Http\Resources;

use App\Models\MediaAsset;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin MediaAsset
 */
final class MediaAssetResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => (string) $this->id,
            'filename' => $this->filename,
            'originalName' => $this->original_name,
            'mimeType' => $this->mime_type,
            'sizeBytes' => (int) $this->size_bytes,
            'url' => $this->url,
            'folder' => $this->folder,
            'alt' => $this->alt,
        ];
    }
}
