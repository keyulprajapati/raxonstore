<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\DTOs\Analytics\PaginationQueryData;
use App\Http\Controllers\Controller;
use App\Http\Resources\Analytics\RedirectClickResource;
use App\Services\AnalyticsService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class AnalyticsController extends Controller
{
    public function __construct(
        private readonly AnalyticsService $analyticsService,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('admin-panel');

        $pagination = PaginationQueryData::fromRequest($request);
        $stats = $this->analyticsService->getDashboardStats();
        $clicksPaginator = $this->analyticsService->listRedirectClicksPaginated(
            $pagination->page,
            $pagination->pageSize,
        );

        return Inertia::render('Admin/Analytics', [
            'totalClicks' => $stats['totalClicks'],
            'amazonClicks' => $stats['amazonClicks'],
            'flipkartClicks' => $stats['flipkartClicks'],
            'chartData' => $stats['chartData'],
            'clicks' => RedirectClickResource::collection($clicksPaginator->items())->resolve($request),
            'page' => $clicksPaginator->currentPage(),
            'pageSize' => $clicksPaginator->perPage(),
            'total' => $clicksPaginator->total(),
        ]);
    }
}
