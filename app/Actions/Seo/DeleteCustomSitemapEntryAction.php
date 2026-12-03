<?php

declare(strict_types=1);

namespace App\Actions\Seo;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\SeoEntityMutated;
use App\Models\CustomSitemapEntry;
use Illuminate\Support\Facades\DB;

final class DeleteCustomSitemapEntryAction
{
    public function execute(CustomSitemapEntry $entry, ?int $userId): void
    {
        $id = (string) $entry->id;
        $path = $entry->path;

        DB::transaction(static function () use ($entry): void {
            $entry->delete();
        });

        SeoEntityMutated::dispatch(
            $userId,
            ActivityAction::DELETE,
            ActivityEntity::SITEMAP,
            "Removed custom sitemap entry \"{$path}\"",
            $id,
        );
    }
}
