<?php

declare(strict_types=1);

namespace App\Actions\Seo;

use App\DTOs\Seo\PageSeoData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\SeoEntityMutated;
use App\Models\PageSeo;
use App\Repositories\Contracts\SeoRepositoryInterface;
use Illuminate\Support\Facades\DB;

final readonly class UpsertPageSeoAction
{
    public function __construct(
        private SeoRepositoryInterface $seoRepository,
    ) {}

    public function execute(PageSeoData $data, ?int $userId): PageSeo
    {
        $existing = $data->id !== null ? $this->seoRepository->findPageSeoById($data->id) : null;
        $isUpdate = $existing !== null;

        $pageSeo = DB::transaction(static function () use ($existing, $data): PageSeo {
            $payload = $data->toPersistenceArray();

            if ($existing !== null) {
                $existing->update($payload);

                return $existing;
            }

            return PageSeo::query()->updateOrCreate(
                ['page_key' => $data->pageKey],
                $payload,
            );
        });

        SeoEntityMutated::dispatch(
            $userId,
            $isUpdate ? ActivityAction::UPDATE : ActivityAction::CREATE,
            ActivityEntity::PAGE_SEO,
            "Saved SEO metadata for \"{$pageSeo->path}\"",
            (string) $pageSeo->id,
        );

        return $pageSeo;
    }
}
