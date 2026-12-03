<?php

declare(strict_types=1);

namespace App\Actions\Media;

use App\DTOs\Media\UploadMediaData;
use App\Enums\ActivityAction;
use App\Events\MediaAssetMutated;
use App\Models\MediaAsset;
use App\Services\Media\MediaStorageService;
use Illuminate\Support\Facades\DB;

final readonly class UploadMediaAssetAction
{
    public function __construct(
        private MediaStorageService $mediaStorage,
    ) {}

    public function execute(UploadMediaData $data): MediaAsset
    {
        $saved = $this->mediaStorage->saveUpload($data->file, $data->folder);

        $asset = DB::transaction(static function () use ($saved, $data): MediaAsset {
            return MediaAsset::create([
                'filename' => $saved->filename,
                'original_name' => $saved->originalName,
                'mime_type' => $saved->mimeType,
                'size_bytes' => $saved->sizeBytes,
                'url' => $saved->url,
                'folder' => $saved->folder,
                'alt' => $data->alt,
            ]);
        });

        MediaAssetMutated::dispatch(
            $data->userId,
            ActivityAction::UPLOAD,
            "Uploaded \"{$saved->originalName}\" to local storage ({$saved->folder})",
            (string) $asset->id,
        );

        return $asset;
    }
}
