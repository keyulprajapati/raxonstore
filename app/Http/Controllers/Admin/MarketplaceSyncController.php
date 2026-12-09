<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\DTOs\Analytics\PaginationQueryData;
use App\Enums\UserRole;
use App\Http\Controllers\Controller;
use App\Jobs\SyncMarketplaceProductsJob;
use App\Models\MarketplaceConnection;
use App\Models\MarketplaceSyncLog;
use App\Services\Marketplace\MarketplaceProductSyncService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MarketplaceSyncController extends Controller
{
    public function __construct(
        private readonly MarketplaceProductSyncService $syncService,
    ) {}

    public function index(Request $request): Response
    {
        $this->syncService->ensureConnectionsExist();
        $canViewSecrets = $request->user()?->hasAnyRole([UserRole::OWNER, UserRole::ADMIN]) ?? false;

        $connections = MarketplaceConnection::query()
            ->where('platform', 'AMAZON')
            ->orderBy('platform')
            ->get()
            ->map(function (MarketplaceConnection $conn) use ($canViewSecrets): array {
                $creds = $conn->resolvedCredentials();

                return [
                    'platform' => $conn->platform,
                    'enabled' => $conn->enabled,
                    'auto_sync_frequency' => $conn->auto_sync_frequency,
                    'default_import_status' => $conn->default_import_status,
                    'has_required_credentials' => $conn->hasRequiredCredentials(),
                    'last_synced_at' => $conn->last_synced_at?->toIso8601String(),
                    'last_status' => $conn->last_status,
                    'last_summary' => $conn->last_summary,
                    'fields' => [
                        'client_id' => $creds['client_id'] ?? '',
                        'seller_id' => $creds['seller_id'] ?? '',
                        'marketplace_id' => $creds['marketplace_id'] ?? 'A21TJRUUN4KGV',
                        'endpoint' => $creds['endpoint'] ?? 'https://sellingpartnerapi-eu.amazon.com',
                        'client_secret' => $canViewSecrets ? ($creds['client_secret'] ?? '') : '',
                        'refresh_token' => $canViewSecrets ? ($creds['refresh_token'] ?? '') : '',
                        'has_client_secret' => ($creds['client_secret'] ?? '') !== '',
                        'has_refresh_token' => ($creds['refresh_token'] ?? '') !== '',
                    ],
                ];
            })
            ->values();

        $pagination = PaginationQueryData::fromRequest($request, 10);

        $logsPaginator = MarketplaceSyncLog::query()
            ->latest('id')
            ->paginate($pagination->pageSize, ['*'], 'page', $pagination->page);

        $logs = collect($logsPaginator->items())
            ->map(fn (MarketplaceSyncLog $log): array => [
                'id' => $log->id,
                'platform' => $log->platform,
                'triggered_by' => $log->triggered_by,
                'status' => $log->status,
                'fetched_count' => $log->fetched_count,
                'created_count' => $log->created_count,
                'updated_count' => $log->updated_count,
                'skipped_count' => $log->skipped_count,
                'error_message' => $log->error_message,
                'started_at' => $log->started_at?->toIso8601String(),
                'finished_at' => $log->finished_at?->toIso8601String(),
            ])
            ->values();

        return Inertia::render('Admin/MarketplaceSync', [
            'connections' => $connections,
            'logs' => $logs,
            'logsPage' => $logsPaginator->currentPage(),
            'logsPageSize' => $logsPaginator->perPage(),
            'logsTotal' => $logsPaginator->total(),
        ]);
    }

    public function update(Request $request, string $platform): RedirectResponse
    {
        $normalized = $this->normalizePlatform($platform);
        $this->syncService->ensureConnectionsExist();

        $connection = MarketplaceConnection::query()->where('platform', $normalized)->firstOrFail();

        $rules = [
            'enabled' => ['required', 'boolean'],
            'auto_sync_frequency' => ['required', Rule::in(MarketplaceConnection::FREQUENCIES)],
            'default_import_status' => ['required', Rule::in(MarketplaceConnection::IMPORT_STATUSES)],
            'client_id' => ['nullable', 'string', 'max:255'],
            'client_secret' => ['nullable', 'string', 'max:500'],
            'refresh_token' => ['nullable', 'string', 'max:2000'],
            'seller_id' => ['nullable', 'string', 'max:120'],
            'marketplace_id' => ['nullable', 'string', 'max:64'],
            'endpoint' => ['nullable', 'url', 'max:255'],
        ];

        $validated = $request->validate($rules);
        $existingCreds = is_array($connection->credentials) ? $connection->credentials : [];

        $credKeys = ['client_id', 'client_secret', 'refresh_token', 'seller_id', 'marketplace_id', 'endpoint'];

        foreach ($credKeys as $key) {
            if (array_key_exists($key, $validated) && is_string($validated[$key]) && trim($validated[$key]) !== '') {
                $existingCreds[$key] = trim($validated[$key]);
            }
        }

        $connection->update([
            'enabled' => (bool) $validated['enabled'],
            'auto_sync_frequency' => $validated['auto_sync_frequency'],
            'default_import_status' => $validated['default_import_status'],
            'credentials' => $existingCreds,
        ]);

        return back()->with('success', "{$normalized} sync settings saved.");
    }

    public function test(string $platform): RedirectResponse
    {
        $normalized = $this->normalizePlatform($platform);
        $result = $this->syncService->testConnection($normalized);

        return back()->with($result['ok'] ? 'success' : 'error', $result['message']);
    }

    public function sync(string $platform): RedirectResponse
    {
        $normalized = $this->normalizePlatform($platform);

        if (config('queue.default') !== 'sync') {
            SyncMarketplaceProductsJob::dispatch($normalized, 'manual');

            return back()->with(
                'success',
                "{$normalized} sync queued in background. Refresh in a moment to view progress."
            );
        }

        $log = $this->syncService->syncPlatform($normalized, triggeredBy: 'manual');

        if (! $log || $log->status !== 'SUCCESS') {
            return back()->with('error', $log?->error_message ?: "{$normalized} sync failed.");
        }

        return back()->with(
            'success',
            "{$normalized} sync complete: {$log->fetched_count} fetched, {$log->created_count} created, {$log->updated_count} updated."
        );
    }

    private function normalizePlatform(string $platform): string
    {
        $upper = strtoupper($platform);
        abort_unless($upper === 'AMAZON', 404);

        return $upper;
    }
}
