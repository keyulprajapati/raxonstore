<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\Marketplace\MarketplaceProductSyncService;
use Illuminate\Console\Command;

class SyncMarketplaceProductsCommand extends Command
{
    protected $signature = 'marketplace:sync
        {--platform=all : Platform to sync (all, amazon, flipkart)}
        {--scheduled : Respect each platform auto_sync_frequency schedule}';

    protected $description = 'Fetch and sync products from Amazon SP-API and Flipkart Seller API';

    public function handle(MarketplaceProductSyncService $syncService): int
    {
        $platformOption = strtolower((string) $this->option('platform'));
        $respectSchedule = (bool) $this->option('scheduled');

        $platforms = match ($platformOption) {
            'amazon' => ['AMAZON'],
            'flipkart' => ['FLIPKART'],
            default => ['AMAZON', 'FLIPKART'],
        };

        $hasFailure = false;

        foreach ($platforms as $platform) {
            $log = $syncService->syncPlatform(
                platform: $platform,
                triggeredBy: $respectSchedule ? 'scheduled' : 'cli',
                respectSchedule: $respectSchedule,
            );

            if (! $log) {
                $this->line("[{$platform}] Skipped (not due or disabled).");
                continue;
            }

            if ($log->status === 'SUCCESS') {
                $this->info("[{$platform}] Synced: fetched={$log->fetched_count}, created={$log->created_count}, updated={$log->updated_count}, skipped={$log->skipped_count}");
            } else {
                $hasFailure = true;
                $this->error("[{$platform}] Failed: {$log->error_message}");
            }
        }

        return $hasFailure ? self::FAILURE : self::SUCCESS;
    }
}
