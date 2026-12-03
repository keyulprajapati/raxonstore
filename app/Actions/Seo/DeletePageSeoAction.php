<?php

declare(strict_types=1);

namespace App\Actions\Seo;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\SeoEntityMutated;
use App\Models\PageSeo;
use Illuminate\Support\Facades\DB;

final class DeletePageSeoAction
{
    public function execute(PageSeo $pageSeo, ?int $userId): void
    {
        $id = (string) $pageSeo->id;
        $path = $pageSeo->path;

        DB::transaction(static function () use ($pageSeo): void {
            $pageSeo->delete();
        });

        SeoEntityMutated::dispatch(
            $userId,
            ActivityAction::DELETE,
            ActivityEntity::PAGE_SEO,
            "Deleted SEO entry for \"{$path}\"",
            $id,
        );
    }
}
