<?php

declare(strict_types=1);

namespace App\Actions\Media;

use App\Enums\ActivityAction;
use App\Events\MediaAssetMutated;
use App\Models\MediaAsset;
use App\Services\Media\MediaStorageService;
use Illuminate\Support\Facades\DB;

final readonly class DeleteMediaAssetAction
{
    public function __construct(
        private MediaStorageService $mediaStorage,
    ) {}

    public function execute(MediaAsset $asset, ?int $userId): void
    {
        $url = $asset->url;
        $id = (string) $asset->id;
        $originalName = $asset->original_name;

        DB::transaction(static function () use ($asset): void {
            $asset->delete();
        });

        $this->mediaStorage->deleteUpload($url);

        MediaAssetMutated::dispatch(
            $userId,
            ActivityAction::DELETE,
            "Deleted local media asset \"{$originalName}\"",
            $id,
        );
    }
}
