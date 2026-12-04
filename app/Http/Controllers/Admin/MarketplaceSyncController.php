<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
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

    public function index(): Response
    {
        $this->syncService->ensureConnectionsExist();

        $connections = MarketplaceConnection::query()
            ->orderBy('platform')
            ->get()
            ->map(function (MarketplaceConnection $conn): array {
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
                    'fields' => $conn->platform === 'AMAZON'
                        ? [
                            'client_id' => $creds['client_id'] ?? '',
                            'seller_id' => $creds['seller_id'] ?? '',
                            'marketplace_id' => $creds['marketplace_id'] ?? 'A21TJRUUN4KGV',
                            'endpoint' => $creds['endpoint'] ?? 'https://sellingpartnerapi-eu.amazon.com',
                            'has_client_secret' => ($creds['client_secret'] ?? '') !== '',
                            'has_refresh_token' => ($creds['refresh_token'] ?? '') !== '',
                        ]
                        : [
                            'app_id' => $creds['app_id'] ?? '',
                            'base_url' => $creds['base_url'] ?? 'https://api.flipkart.net/sellers',
                            'oauth_url' => $creds['oauth_url'] ?? 'https://api.flipkart.net/oauth-service/oauth/token',
                            'has_app_secret' => ($creds['app_secret'] ?? '') !== '',
                        ],
                ];
            })
            ->values();

        $logs = MarketplaceSyncLog::query()
            ->latest('id')
            ->limit(15)
            ->get()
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
        ];

        if ($normalized === 'AMAZON') {
            $rules['client_id'] = ['nullable', 'string', 'max:255'];
            $rules['client_secret'] = ['nullable', 'string', 'max:500'];
            $rules['refresh_token'] = ['nullable', 'string', 'max:2000'];
            $rules['seller_id'] = ['nullable', 'string', 'max:120'];
            $rules['marketplace_id'] = ['nullable', 'string', 'max:64'];
            $rules['endpoint'] = ['nullable', 'url', 'max:255'];
        } else {
            $rules['app_id'] = ['nullable', 'string', 'max:255'];
            $rules['app_secret'] = ['nullable', 'string', 'max:500'];
            $rules['base_url'] = ['nullable', 'url', 'max:255'];
            $rules['oauth_url'] = ['nullable', 'url', 'max:255'];
        }

        $validated = $request->validate($rules);
        $existingCreds = is_array($connection->credentials) ? $connection->credentials : [];

        $credKeys = $normalized === 'AMAZON'
            ? ['client_id', 'client_secret', 'refresh_token', 'seller_id', 'marketplace_id', 'endpoint']
            : ['app_id', 'app_secret', 'base_url', 'oauth_url'];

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
        abort_unless(in_array($upper, ['AMAZON', 'FLIPKART'], true), 404);

        return $upper;
    }
}
