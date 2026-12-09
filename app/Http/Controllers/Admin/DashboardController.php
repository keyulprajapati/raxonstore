<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\DTOs\Analytics\PaginationQueryData;
use App\Http\Controllers\Controller;
use App\Http\Resources\Analytics\ActivityLogResource;
use App\Http\Resources\Analytics\TopProductResource;
use App\Services\AnalyticsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function __construct(
        private readonly AnalyticsService $analyticsService,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('admin-panel');

        $pagination = PaginationQueryData::fromRequest($request, 5);
        $stats = $this->analyticsService->getDashboardStats($pagination->page, $pagination->pageSize);

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalProducts' => $stats['totalProducts'],
                'activeProducts' => $stats['activeProducts'],
                'draftProducts' => $stats['draftProducts'],
                'totalClicks' => $stats['totalClicks'],
                'amazonClicks' => $stats['amazonClicks'],
                'indexedPagesCount' => $stats['indexedPagesCount'],
                'mediaCount' => $stats['mediaCount'],
                'chartData' => $stats['chartData'],
                'topProducts' => TopProductResource::collection($stats['topProducts'])->resolve($request),
                'topProductsPage' => $stats['topProductsPage'],
                'topProductsPageSize' => $stats['topProductsPageSize'],
                'topProductsTotal' => $stats['topProductsTotal'],
                'recentActivities' => ActivityLogResource::collection($stats['recentActivities'])->resolve($request),
            ],
        ]);
    }
}
