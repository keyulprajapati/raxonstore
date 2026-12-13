<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Models\MarketplaceConnection;
use App\Models\MarketplaceSyncLog;
use App\Services\Marketplace\MarketplaceProductSyncService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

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

    public function failed(Throwable $exception): void
    {
        $normalized = strtoupper($this->platform);
        $message = Str::limit($exception->getMessage(), 2000);

        Log::error("Queued sync job failed for {$normalized}", [
            'platform' => $normalized,
            'triggered_by' => $this->triggeredBy,
            'error' => $exception->getMessage(),
        ]);

        $runningLog = MarketplaceSyncLog::query()
            ->where('platform', $normalized)
            ->where('status', 'RUNNING')
            ->latest('id')
            ->first();

        if ($runningLog) {
            $runningLog->update([
                'status' => 'FAILED',
                'error_message' => $message,
                'finished_at' => now(),
            ]);
        } else {
            MarketplaceSyncLog::query()->create([
                'platform' => $normalized,
                'triggered_by' => $this->triggeredBy,
                'status' => 'FAILED',
                'error_message' => $message,
                'started_at' => now(),
                'finished_at' => now(),
            ]);
        }

        MarketplaceConnection::query()
            ->where('platform', $normalized)
            ->update([
                'last_synced_at' => now(),
                'last_status' => 'FAILED',
                'last_summary' => ['error' => $message],
            ]);
    }
}
