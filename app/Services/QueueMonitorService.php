<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\MarketplaceSyncLog;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class QueueMonitorService
{
    /**
     * @return array<string, mixed>
     */
    public function getOverview(
        int $failedPage = 1,
        int $failedPageSize = 10,
        int $pendingPage = 1,
        int $pendingPageSize = 10,
        int $syncPage = 1,
        int $syncPageSize = 10,
    ): array {
        $hasJobsTable = Schema::hasTable('jobs');
        $hasFailedJobsTable = Schema::hasTable('failed_jobs');

        $pendingCount = $hasJobsTable ? DB::table('jobs')->count() : 0;
        $stuckPendingCount = $hasJobsTable
            ? DB::table('jobs')->whereNull('reserved_at')->where('created_at', '<', now()->subMinutes(5)->timestamp)->count()
            : 0;
        $failedCount = $hasFailedJobsTable ? DB::table('failed_jobs')->count() : 0;
        $failedSyncCount = MarketplaceSyncLog::query()->where('status', 'FAILED')->count();
        $runningSyncCount = MarketplaceSyncLog::query()->where('status', 'RUNNING')->count();

        $failedPaginator = $hasFailedJobsTable
            ? DB::table('failed_jobs')->orderByDesc('id')->paginate($failedPageSize, ['*'], 'failedPage', $failedPage)
            : null;

        $pendingPaginator = $hasJobsTable
            ? DB::table('jobs')->orderByDesc('id')->paginate($pendingPageSize, ['*'], 'pendingPage', $pendingPage)
            : null;

        $syncErrorPaginator = MarketplaceSyncLog::query()
            ->whereIn('status', ['FAILED', 'RUNNING'])
            ->latest('id')
            ->paginate($syncPageSize, ['*'], 'syncPage', $syncPage);

        return [
            'summary' => [
                'queueConnection' => (string) config('queue.default', 'sync'),
                'pendingCount' => $pendingCount,
                'stuckPendingCount' => $stuckPendingCount,
                'failedCount' => $failedCount,
                'failedSyncCount' => $failedSyncCount,
                'runningSyncCount' => $runningSyncCount,
                'logFileSize' => $this->logFileSize(),
            ],
            'failedJobs' => [
                'items' => $this->mapFailedJobs($failedPaginator),
                'page' => $failedPaginator?->currentPage() ?? 1,
                'pageSize' => $failedPaginator?->perPage() ?? $failedPageSize,
                'total' => $failedPaginator?->total() ?? 0,
            ],
            'pendingJobs' => [
                'items' => $this->mapPendingJobs($pendingPaginator),
                'page' => $pendingPaginator?->currentPage() ?? 1,
                'pageSize' => $pendingPaginator?->perPage() ?? $pendingPageSize,
                'total' => $pendingPaginator?->total() ?? 0,
            ],
            'syncIssues' => [
                'items' => $this->mapSyncIssues($syncErrorPaginator),
                'page' => $syncErrorPaginator->currentPage(),
                'pageSize' => $syncErrorPaginator->perPage(),
                'total' => $syncErrorPaginator->total(),
            ],
            'recentAppErrors' => $this->tailRecentLogErrors(20),
        ];
    }

    public function diagnoseError(?string $message): ?string
    {
        if ($message === null || trim($message) === '') {
            return null;
        }

        $lower = strtolower($message);

        if (str_contains($lower, 'sandbox') && str_contains($lower, 'report')) {
            return 'Endpoint is still set to Amazon Sandbox. Switch SP-API Endpoint to Production and use Production keys.';
        }
        if (str_contains($lower, 'lwa') || str_contains($lower, 'invalid_client') || str_contains($lower, 'invalid_grant')) {
            return 'Amazon LWA Client ID, Client Secret, or Refresh Token was rejected. Re-check or re-generate keys in Seller Central.';
        }
        if (str_contains($lower, '403') || str_contains($lower, 'unauthorized') || str_contains($lower, 'access to requested resource is denied')) {
            return 'Amazon SP-API returned 403 Denied. Ensure Product Listing / Catalog / Reports roles are approved and Refresh Token was authorized AFTER approving roles.';
        }
        if (str_contains($lower, 'timed out') || str_contains($lower, 'timeout') || str_contains($lower, 'max_execution_time')) {
            return 'Job or HTTP request timed out waiting on Amazon report or PHP limit. Run `php artisan marketplace:sync` manually or ensure worker runs with sufficient timeout (`queue:work` / Hostinger cron).';
        }
        if (str_contains($lower, 'could not resolve host') || str_contains($lower, 'connection refused') || str_contains($lower, 'curl error')) {
            return 'Server outbound network request failed (DNS/firewall/TLS). Verify server outbound HTTPS connectivity to api.amazon.com and sellingpartnerapi-eu.amazon.com.';
        }
        if (str_contains($lower, 'app_key') || str_contains($lower, 'mac is invalid') || str_contains($lower, 'decrypt')) {
            return 'Encryption key mismatch (APP_KEY changed after saving credentials). Re-enter and Save Amazon SP-API credentials in /admin/marketplace-sync.';
        }
        if (str_contains($lower, 'no such table') || str_contains($lower, 'sqlstate')) {
            return 'Database schema or lock error. Run `php artisan migrate --force` and verify database file/permissions.';
        }
        if (str_contains($lower, 'memory') || str_contains($lower, 'allowed memory size')) {
            return 'PHP memory limit exceeded during sync. Increase PHP memory_limit on the server (recommended 256M+).';
        }

        return null;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function mapFailedJobs(?LengthAwarePaginator $paginator): array
    {
        if (! $paginator) {
            return [];
        }

        return collect($paginator->items())
            ->map(function (object $row): array {
                $jobName = $this->extractJobName((string) ($row->payload ?? ''));
                $exception = (string) ($row->exception ?? '');
                $firstLine = strtok($exception, "\r\n") ?: 'Job failed without exception text';

                return [
                    'id' => (string) $row->id,
                    'uuid' => (string) $row->uuid,
                    'connection' => (string) $row->connection,
                    'queue' => (string) $row->queue,
                    'jobName' => $jobName,
                    'summary' => Str::limit(trim($firstLine), 220),
                    'exception' => Str::limit($exception, 8000),
                    'hint' => $this->diagnoseError($exception),
                    'failedAt' => $row->failed_at ? Carbon::parse((string) $row->failed_at)->toIso8601String() : null,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function mapPendingJobs(?LengthAwarePaginator $paginator): array
    {
        if (! $paginator) {
            return [];
        }

        $stuckThreshold = now()->subMinutes(5)->timestamp;

        return collect($paginator->items())
            ->map(function (object $row) use ($stuckThreshold): array {
                $createdTs = (int) ($row->created_at ?? 0);
                $reservedTs = $row->reserved_at !== null ? (int) $row->reserved_at : null;
                $availableTs = (int) ($row->available_at ?? 0);

                return [
                    'id' => (string) $row->id,
                    'queue' => (string) $row->queue,
                    'jobName' => $this->extractJobName((string) ($row->payload ?? '')),
                    'attempts' => (int) ($row->attempts ?? 0),
                    'isStuck' => $reservedTs === null && $createdTs > 0 && $createdTs < $stuckThreshold,
                    'reservedAt' => $reservedTs ? Carbon::createFromTimestamp($reservedTs)->toIso8601String() : null,
                    'availableAt' => $availableTs ? Carbon::createFromTimestamp($availableTs)->toIso8601String() : null,
                    'createdAt' => $createdTs ? Carbon::createFromTimestamp($createdTs)->toIso8601String() : null,
                ];
            })
            ->values()
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function mapSyncIssues(LengthAwarePaginator $paginator): array
    {
        return collect($paginator->items())
            ->map(fn (MarketplaceSyncLog $log): array => [
                'id' => $log->id,
                'platform' => $log->platform,
                'triggeredBy' => $log->triggered_by,
                'status' => $log->status,
                'errorMessage' => $log->error_message ?: ($log->status === 'RUNNING' ? 'Still marked RUNNING (worker may still be working or died before finishing).' : 'Unknown failure'),
                'hint' => $this->diagnoseError($log->error_message),
                'startedAt' => $log->started_at?->toIso8601String(),
                'finishedAt' => $log->finished_at?->toIso8601String(),
            ])
            ->values()
            ->all();
    }

    private function extractJobName(string $payload): string
    {
        /** @var mixed $decoded */
        $decoded = json_decode($payload, true);
        if (! is_array($decoded)) {
            return 'QueuedJob';
        }

        $raw = (string) ($decoded['displayName'] ?? $decoded['job'] ?? 'QueuedJob');

        return class_basename($raw);
    }

    private function logFileSize(): int
    {
        $path = storage_path('logs/laravel.log');

        return is_file($path) ? (int) filesize($path) : 0;
    }

    /**
     * Reads only the tail of storage/logs/laravel.log (zero DB storage) and extracts recent error entries.
     *
     * @return list<array{timestamp: string, level: string, message: string}>
     */
    private function tailRecentLogErrors(int $limit = 20): array
    {
        $path = storage_path('logs/laravel.log');
        if (! is_file($path) || ! is_readable($path)) {
            return [];
        }

        $size = (int) filesize($path);
        if ($size === 0) {
            return [];
        }

        $readBytes = min($size, 131072); // Max 128 KB from file tail
        $fh = fopen($path, 'rb');
        if (! $fh) {
            return [];
        }

        try {
            if ($size > $readBytes) {
                fseek($fh, -$readBytes, SEEK_END);
            }
            $chunk = stream_get_contents($fh) ?: '';
        } finally {
            fclose($fh);
        }

        $entries = [];
        $lines = preg_split("/\r\n|\n|\r/", $chunk) ?: [];

        foreach ($lines as $line) {
            if (preg_match('/^\[(\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}[^\]]*)\]\s+\w+\.(ERROR|CRITICAL|ALERT|EMERGENCY):\s+(.*)$/i', $line, $m) === 1) {
                $entries[] = [
                    'timestamp' => $m[1],
                    'level' => strtoupper($m[2]),
                    'message' => Str::limit(trim($m[3]), 400),
                ];
            }
        }

        return array_slice(array_reverse($entries), 0, $limit);
    }
}
