<?php

declare(strict_types=1);

namespace App\Actions\Seo;

use App\DTOs\Seo\CustomSitemapEntryData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\SeoEntityMutated;
use App\Models\CustomSitemapEntry;
use Illuminate\Support\Facades\DB;

final class CreateCustomSitemapEntryAction
{
    public function execute(CustomSitemapEntryData $data, ?int $userId): CustomSitemapEntry
    {
        $entry = DB::transaction(static function () use ($data): CustomSitemapEntry {
            return CustomSitemapEntry::query()->updateOrCreate(
                ['path' => $data->path],
                [...$data->toPersistenceArray(), 'last_modified' => now()],
            );
        });

        SeoEntityMutated::dispatch(
            $userId,
            ActivityAction::CREATE,
            ActivityEntity::SITEMAP,
            "Added custom sitemap URL \"{$entry->path}\"",
            (string) $entry->id,
        );

        return $entry;
    }
}
