<?php

declare(strict_types=1);

namespace App\Actions\Seo;

use App\DTOs\Seo\SiteSettingsData;
use App\Enums\ActivityAction;
use App\Enums\ActivityEntity;
use App\Events\SeoEntityMutated;
use App\Models\SiteSetting;
use App\Repositories\Contracts\SeoRepositoryInterface;
use Illuminate\Support\Facades\DB;

final readonly class UpdateSiteSettingsAction
{
    public function __construct(
        private SeoRepositoryInterface $seoRepository,
    ) {}

    public function execute(SiteSettingsData $data, ?int $userId): SiteSetting
    {
        $settings = DB::transaction(function () use ($data): SiteSetting {
            $settings = $this->seoRepository->getOrCreateDefaultSettings();
            $settings->update($data->toPersistenceArray());

            return $settings;
        });

        SeoEntityMutated::dispatch(
            $userId,
            ActivityAction::UPDATE,
            ActivityEntity::SETTING,
            'Updated global site settings & robots configuration',
            'default',
        );

        return $settings;
    }
}
