<?php

declare(strict_types=1);

namespace App\Actions\Catalog;

use App\DTOs\Catalog\CategoryData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\CatalogEntityMutated;
use App\Models\Category;
use Illuminate\Support\Facades\DB;

final class UpsertCategoryAction
{
    public function execute(?Category $category, CategoryData $data, ?int $userId): Category
    {
        $isUpdate = $category !== null;

        $saved = DB::transaction(static function () use ($category, $data): Category {
            if ($category !== null) {
                $category->update($data->toPersistenceArray());

                return $category;
            }

            return Category::create($data->toPersistenceArray());
        });

        $action = $isUpdate ? ActivityAction::UPDATE : ActivityAction::CREATE;
        $verb = $isUpdate ? 'Updated' : 'Created';

        CatalogEntityMutated::dispatch(
            $userId,
            $action,
            ActivityEntity::CATEGORY,
            "{$verb} category \"{$saved->name}\"",
            (string) $saved->id,
        );

        return $saved;
    }
}
