<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Services\Marketplace\MarketplaceProductSyncService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class SyncMarketplaceProductsJob implements ShouldQueue
{
    use Queueable;

    public int $timeout = 1200;

    public int $tries = 1;

    public function __construct(
        public readonly string $platform,
        public readonly string $triggeredBy = 'manual',
    ) {}

    public function handle(MarketplaceProductSyncService $syncService): void
    {
        $syncService->syncPlatform($this->platform, triggeredBy: $this->triggeredBy);
    }
}
