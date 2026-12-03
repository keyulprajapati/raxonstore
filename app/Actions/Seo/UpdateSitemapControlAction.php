<?php

declare(strict_types=1);

namespace App\Actions\Seo;

use App\DTOs\Seo\SitemapControlData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\SeoEntityMutated;
use App\Exceptions\ResourceConflictException;
use App\Models\Category;
use App\Models\CustomSitemapEntry;
use App\Models\PageSeo;
use App\Models\Product;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\DB;

final class UpdateSitemapControlAction
{
    public function execute(SitemapControlData $data, ?int $userId): void
    {
        /** @var class-string<Model> $modelClass */
        [$modelClass, $flagColumn, $priorityColumn, $freqColumn, $updateLastModified] = match ($data->type) {
            'product' => [Product::class, 'include_in_sitemap', 'sitemap_priority', 'sitemap_change_freq', false],
            'page' => [PageSeo::class, 'include_in_sitemap', 'sitemap_priority', 'sitemap_change_freq', false],
            'category' => [Category::class, 'include_in_sitemap', 'sitemap_priority', 'sitemap_change_freq', false],
            'custom' => [CustomSitemapEntry::class, 'is_active', 'priority', 'change_freq', true],
            default => throw new ResourceConflictException("Unsupported sitemap entry type: {$data->type}", 'type'),
        };

        $payload = [$flagColumn => $data->includeInSitemap];

        if ($data->priority !== null) {
            $payload[$priorityColumn] = $data->priority;
        }

        if ($data->changeFreq !== null) {
            $payload[$freqColumn] = $data->changeFreq->value;
        }

        if ($updateLastModified) {
            $payload['last_modified'] = now();
        }

        DB::transaction(static function () use ($modelClass, $data, $payload): void {
            $modelClass::query()->whereKey($data->id)->update($payload);
        });

        SeoEntityMutated::dispatch(
            $userId,
            ActivityAction::UPDATE,
            ActivityEntity::SITEMAP,
            "Updated sitemap configuration for {$data->type} ({$data->id})",
            (string) $data->id,
        );
    }
}
