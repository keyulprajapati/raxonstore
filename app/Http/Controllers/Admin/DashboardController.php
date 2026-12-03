<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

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

        $stats = $this->analyticsService->getDashboardStats();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalProducts' => $stats['totalProducts'],
                'activeProducts' => $stats['activeProducts'],
                'draftProducts' => $stats['draftProducts'],
                'totalClicks' => $stats['totalClicks'],
                'amazonClicks' => $stats['amazonClicks'],
                'flipkartClicks' => $stats['flipkartClicks'],
                'indexedPagesCount' => $stats['indexedPagesCount'],
                'mediaCount' => $stats['mediaCount'],
                'chartData' => $stats['chartData'],
                'topProducts' => TopProductResource::collection($stats['topProducts'])->resolve($request),
                'recentActivities' => ActivityLogResource::collection($stats['recentActivities'])->resolve($request),
            ],
        ]);
    }
}
