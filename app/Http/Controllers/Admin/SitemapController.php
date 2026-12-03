<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Seo\CreateCustomSitemapEntryAction;
use App\Actions\Seo\DeleteCustomSitemapEntryAction;
use App\Actions\Seo\UpdateSitemapControlAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CustomSitemapEntryRequest;
use App\Http\Requests\Admin\UpdateSitemapControlRequest;
use App\Models\CustomSitemapEntry;
use App\Services\SeoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class SitemapController extends Controller
{
    public function __construct(
        private readonly SeoService $seoService,
    ) {}

    public function index(): Response
    {
        Gate::authorize('viewAny', CustomSitemapEntry::class);

        $settings = $this->seoService->getSiteSettings();

        return Inertia::render('Admin/Sitemaps', [
            'rows' => $this->seoService->buildAdminSitemapRows(),
            'siteUrl' => $settings->site_url,
            'availableRoutes' => $this->seoService->listAvailableStorefrontRoutes(),
        ]);
    }

    public function storeCustom(
        CustomSitemapEntryRequest $request,
        CreateCustomSitemapEntryAction $action,
    ): RedirectResponse {
        $action->execute($request->toDto(), $request->user()?->id);

        return back()->with('success', 'Custom URL added to sitemap');
    }

    public function updateControl(
        UpdateSitemapControlRequest $request,
        UpdateSitemapControlAction $action,
    ): RedirectResponse {
        $action->execute($request->toDto(), $request->user()?->id);

        return back()->with('success', 'Updated sitemap settings');
    }

    public function destroyCustom(
        Request $request,
        CustomSitemapEntry $entry,
        DeleteCustomSitemapEntryAction $action,
    ): RedirectResponse {
        Gate::authorize('delete', $entry);

        $action->execute($entry, $request->user()?->id);

        return back()->with('success', 'Custom entry removed');
    }
}
