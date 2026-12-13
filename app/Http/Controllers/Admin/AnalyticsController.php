<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\DTOs\Analytics\PaginationQueryData;
use App\Http\Controllers\Controller;
use App\Http\Resources\Analytics\RedirectClickResource;
use App\Models\SiteSetting;
use App\Services\AnalyticsService;
use App\Services\GoogleAnalyticsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class AnalyticsController extends Controller
{
    public function __construct(
        private readonly AnalyticsService $analyticsService,
        private readonly GoogleAnalyticsService $googleAnalytics,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('admin-panel');

        $days = (int) $request->query('days', 14);
        $pagination = PaginationQueryData::fromRequest($request);
        $stats = $this->analyticsService->getDashboardStats();
        $clicksPaginator = $this->analyticsService->listRedirectClicksPaginated(
            $pagination->page,
            $pagination->pageSize,
        );

        return Inertia::render('Admin/Analytics', [
            'totalClicks' => $stats['totalClicks'],
            'amazonClicks' => $stats['amazonClicks'],
            'chartData' => $stats['chartData'],
            'clicks' => RedirectClickResource::collection($clicksPaginator->items())->resolve($request),
            'page' => $clicksPaginator->currentPage(),
            'pageSize' => $clicksPaginator->perPage(),
            'total' => $clicksPaginator->total(),
            'googleAnalytics' => $this->googleAnalytics->getAdminReport($days),
        ]);
    }

    public function updateConfig(Request $request): RedirectResponse
    {
        Gate::authorize('admin-manage');

        $validated = $request->validate([
            'ga4_property_id' => ['nullable', 'string', 'max:32', 'regex:/^\d{5,20}$/'],
            'ga4_measurement_id' => ['nullable', 'string', 'max:32', 'regex:/^(G|GTM)-[A-Z0-9]{4,20}$/i'],
        ], [
            'ga4_property_id.regex' => 'GA4 Property ID must be numeric (e.g. 412345678 from GA4 Admin -> Property Settings).',
            'ga4_measurement_id.regex' => 'Tag ID must look like G-XXXXXXXXXX (GA4) or GTM-XXXXXXX (Tag Manager).',
        ]);

        $setting = SiteSetting::query()->where('setting_key', 'default')->first();
        if (! $setting) {
            return back()->with('error', 'Default site settings record not found. Run db:seed first.');
        }

        $setting->update([
            'ga4_property_id' => isset($validated['ga4_property_id']) && trim($validated['ga4_property_id']) !== ''
                ? trim($validated['ga4_property_id'])
                : null,
            'ga4_measurement_id' => isset($validated['ga4_measurement_id']) && trim($validated['ga4_measurement_id']) !== ''
                ? strtoupper(trim($validated['ga4_measurement_id']))
                : null,
        ]);

        return back()->with('success', 'Google Analytics settings saved.');
    }
}
