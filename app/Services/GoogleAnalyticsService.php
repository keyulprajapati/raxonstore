<?php

declare(strict_types=1);

namespace App\Services;

use Carbon\CarbonInterface;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Spatie\Analytics\Facades\Analytics;
use Spatie\Analytics\Period;
use Throwable;

class GoogleAnalyticsService
{
    public function __construct(
        private readonly SeoService $seoService,
    ) {}

    public function resolvePropertyId(): string
    {
        $fromEnv = trim((string) config('analytics.property_id', ''));
        if ($fromEnv !== '') {
            return $fromEnv;
        }

        try {
            $settings = $this->seoService->getSiteSettings();

            return trim((string) ($settings->ga4_property_id ?? ''));
        } catch (Throwable) {
            return '';
        }
    }

    public function resolveMeasurementId(): string
    {
        $fromEnv = trim((string) config('analytics.measurement_id', ''));
        if ($fromEnv !== '') {
            return $fromEnv;
        }

        try {
            $settings = $this->seoService->getSiteSettings();

            return trim((string) ($settings->ga4_measurement_id ?? ''));
        } catch (Throwable) {
            return '';
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function getAdminReport(int $days = 14): array
    {
        $normalizedDays = in_array($days, [7, 14, 30], true) ? $days : 14;
        $credentialsInfo = $this->inspectCredentials();
        $propertyId = $this->resolvePropertyId();
        $measurementId = $this->resolveMeasurementId();

        $base = [
            'days' => $normalizedDays,
            'propertyId' => $propertyId,
            'measurementId' => $measurementId,
            'propertyIdFromEnv' => trim((string) config('analytics.property_id', '')) !== '',
            'measurementIdFromEnv' => trim((string) config('analytics.measurement_id', '')) !== '',
            'hasCredentials' => $credentialsInfo['exists'],
            'serviceAccountEmail' => $credentialsInfo['clientEmail'],
            'projectId' => $credentialsInfo['projectId'],
            'status' => 'unconfigured',
            'errorMessage' => null,
            'summary' => [
                'totalVisitors' => 0,
                'totalPageViews' => 0,
            ],
            'dailySeries' => [],
            'topPages' => [],
            'topReferrers' => [],
            'topCountries' => [],
            'userTypes' => [],
        ];

        if (! $credentialsInfo['exists']) {
            $base['status'] = 'missing_credentials';

            return $base;
        }

        if ($propertyId === '') {
            $base['status'] = 'needs_property_id';

            return $base;
        }

        try {
            config(['analytics.property_id' => $propertyId]);
            Analytics::setPropertyId($propertyId);

            $period = Period::days($normalizedDays);

            $visitorsAndViews = Analytics::fetchTotalVisitorsAndPageViews($period, $normalizedDays + 1);
            $mostVisited = Analytics::fetchMostVisitedPages($period, 10);
            $topReferrers = Analytics::fetchTopReferrers($period, 8);
            $topCountries = Analytics::fetchTopCountries($period, 8);
            $userTypes = Analytics::fetchUserTypes($period);

            $dailySeries = $visitorsAndViews
                ->sortBy(static fn (array $row): string => $row['date'] instanceof CarbonInterface
                    ? $row['date']->format('Y-m-d')
                    : (string) $row['date'])
                ->map(static function (array $row): array {
                    $dateObj = $row['date'] instanceof CarbonInterface
                        ? $row['date']
                        : Carbon::parse((string) $row['date']);

                    return [
                        'date' => $dateObj->format('d M'),
                        'visitors' => (int) ($row['activeUsers'] ?? 0),
                        'pageViews' => (int) ($row['screenPageViews'] ?? 0),
                    ];
                })
                ->values()
                ->all();

            $base['status'] = 'connected';
            $base['summary'] = [
                'totalVisitors' => array_sum(array_column($dailySeries, 'visitors')),
                'totalPageViews' => array_sum(array_column($dailySeries, 'pageViews')),
            ];
            $base['dailySeries'] = $dailySeries;
            $base['topPages'] = $mostVisited
                ->map(static fn (array $row): array => [
                    'title' => (string) ($row['pageTitle'] ?? '(untitled)'),
                    'url' => (string) ($row['fullPageUrl'] ?? ''),
                    'pageViews' => (int) ($row['screenPageViews'] ?? 0),
                ])
                ->values()
                ->all();
            $base['topReferrers'] = $topReferrers
                ->map(static fn (array $row): array => [
                    'source' => trim((string) ($row['pageReferrer'] ?? '')) ?: '(direct / none)',
                    'pageViews' => (int) ($row['screenPageViews'] ?? 0),
                ])
                ->values()
                ->all();
            $base['topCountries'] = $topCountries
                ->map(static fn (array $row): array => [
                    'country' => trim((string) ($row['country'] ?? '')) ?: 'Unknown',
                    'pageViews' => (int) ($row['screenPageViews'] ?? 0),
                ])
                ->values()
                ->all();
            $base['userTypes'] = $userTypes
                ->map(static fn (array $row): array => [
                    'type' => ucfirst(trim((string) ($row['newVsReturning'] ?? '')) ?: 'Unknown'),
                    'users' => (int) ($row['activeUsers'] ?? 0),
                ])
                ->values()
                ->all();
        } catch (Throwable $e) {
            Log::warning('Google Analytics GA4 report fetch failed', [
                'property_id' => $propertyId,
                'error' => $e->getMessage(),
            ]);

            $base['status'] = 'error';
            $base['errorMessage'] = $this->humanizeError($e->getMessage());
        }

        return $base;
    }

    /**
     * @return array{exists: bool, clientEmail: ?string, projectId: ?string}
     */
    private function inspectCredentials(): array
    {
        $configured = config('analytics.service_account_credentials_json');

        if (is_array($configured)) {
            return [
                'exists' => ! empty($configured['client_email']) && ! empty($configured['private_key']),
                'clientEmail' => isset($configured['client_email']) ? (string) $configured['client_email'] : null,
                'projectId' => isset($configured['project_id']) ? (string) $configured['project_id'] : null,
            ];
        }

        $path = (string) $configured;
        if ($path === '' || ! is_file($path)) {
            return [
                'exists' => false,
                'clientEmail' => null,
                'projectId' => null,
            ];
        }

        try {
            /** @var mixed $decoded */
            $decoded = json_decode((string) file_get_contents($path), true);
            if (! is_array($decoded)) {
                return ['exists' => false, 'clientEmail' => null, 'projectId' => null];
            }

            return [
                'exists' => ! empty($decoded['client_email']) && ! empty($decoded['private_key']),
                'clientEmail' => isset($decoded['client_email']) ? (string) $decoded['client_email'] : null,
                'projectId' => isset($decoded['project_id']) ? (string) $decoded['project_id'] : null,
            ];
        } catch (Throwable) {
            return ['exists' => false, 'clientEmail' => null, 'projectId' => null];
        }
    }

    private function humanizeError(string $raw): string
    {
        $lower = strtolower($raw);
        if (str_contains($lower, 'permission') || str_contains($lower, '403') || str_contains($lower, 'sufficient permissions')) {
            return 'Permission denied by Google Analytics. Make sure the service account email has at least Viewer access in GA4 Admin -> Property Access Management.';
        }

        if (str_contains($lower, 'property') && str_contains($lower, 'not found')) {
            return 'GA4 Property ID not found. Verify the numeric Property ID in Google Analytics -> Admin -> Property Settings.';
        }

        return $raw !== '' ? $raw : 'Unable to connect to Google Analytics API.';
    }
}
