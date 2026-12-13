<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\QueueMonitorService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class JobMonitorController extends Controller
{
    public function __construct(
        private readonly QueueMonitorService $queueMonitor,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('admin-panel');

        $failedPage = max(1, (int) $request->query('failedPage', 1));
        $failedPageSize = min(100, max(1, (int) $request->query('failedPageSize', 10)));
        $pendingPage = max(1, (int) $request->query('pendingPage', 1));
        $pendingPageSize = min(100, max(1, (int) $request->query('pendingPageSize', 10)));
        $syncPage = max(1, (int) $request->query('syncPage', 1));
        $syncPageSize = min(100, max(1, (int) $request->query('syncPageSize', 10)));

        $overview = $this->queueMonitor->getOverview(
            failedPage: $failedPage,
            failedPageSize: $failedPageSize,
            pendingPage: $pendingPage,
            pendingPageSize: $pendingPageSize,
            syncPage: $syncPage,
            syncPageSize: $syncPageSize,
        );

        return Inertia::render('Admin/QueueJobs', $overview);
    }

    public function retryFailed(string $id): RedirectResponse
    {
        Gate::authorize('admin-manage');

        Artisan::call('queue:retry', ['id' => [$id]]);

        return back()->with('success', "Failed job #{$id} pushed back onto the queue.");
    }

    public function retryAllFailed(): RedirectResponse
    {
        Gate::authorize('admin-manage');

        Artisan::call('queue:retry', ['id' => ['all']]);

        return back()->with('success', 'All failed jobs pushed back onto the queue.');
    }

    public function forgetFailed(string $id): RedirectResponse
    {
        Gate::authorize('admin-manage');

        Artisan::call('queue:forget', ['id' => $id]);

        return back()->with('success', "Failed job #{$id} deleted.");
    }

    public function flushFailed(): RedirectResponse
    {
        Gate::authorize('admin-manage');

        Artisan::call('queue:flush');

        return back()->with('success', 'All failed jobs cleared.');
    }
}
