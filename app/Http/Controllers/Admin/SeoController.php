<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Seo\DeletePageSeoAction;
use App\Actions\Seo\UpsertPageSeoAction;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\PageSeoRequest;
use App\Http\Resources\Seo\PageSeoResource;
use App\Models\PageSeo;
use App\Services\Media\MediaStorageService;
use App\Services\SeoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class SeoController extends Controller
{
    public function __construct(
        private readonly SeoService $seoService,
        private readonly MediaStorageService $mediaStorage,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', PageSeo::class);

        $pages = $this->seoService->listPageSeos();
        $settings = $this->seoService->getSiteSettings();

        return Inertia::render('Admin/Seo', [
            'siteUrl' => $settings->site_url,
            'mediaAssets' => $this->mediaStorage->listAvailableLocalMedia(),
            'pages' => PageSeoResource::collection($pages)->resolve($request),
        ]);
    }

    public function upsert(PageSeoRequest $request, UpsertPageSeoAction $action): RedirectResponse
    {
        $action->execute($request->toDto(), $request->user()?->id);

        return back()->with('success', 'SEO configuration saved');
    }

    public function destroy(
        Request $request,
        PageSeo $pageSeo,
        DeletePageSeoAction $action,
    ): RedirectResponse {
        Gate::authorize('delete', $pageSeo);

        $action->execute($pageSeo, $request->user()?->id);

        return back()->with('success', 'SEO entry deleted');
    }
}
