<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\CatalogEntityMutated;
use App\Models\Category;
use Illuminate\Support\Facades\DB;

final class DeleteCategoryAction
{
    public function execute(Category $category, ?int $userId): void
    {
        $id = (string) $category->id;
        $name = $category->name;

        DB::transaction(static function () use ($category): void {
            $category->delete();
        });

        CatalogEntityMutated::dispatch(
            $userId,
            ActivityAction::DELETE,
            ActivityEntity::CATEGORY,
            "Deleted category \"{$name}\"",
            $id,
        );
    }
}
