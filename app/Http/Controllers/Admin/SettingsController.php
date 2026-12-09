<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Seo\UpdateSiteSettingsAction;
use App\Enums\ProductStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SiteSettingsRequest;
use App\Http\Resources\Seo\SiteSettingFormResource;
use App\Models\Product;
use App\Services\Catalog\ProductQueryService;
use App\Services\Media\MediaStorageService;
use App\Services\SeoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class SettingsController extends Controller
{
    public function __construct(
        private readonly SeoService $seoService,
        private readonly MediaStorageService $mediaStorage,
        private readonly ProductQueryService $productQuery,
    ) {}

    public function index(Request $request): Response
    {
        $settings = $this->seoService->getSiteSettings();
        Gate::authorize('viewAny', $settings::class);

        $homeSeo = $this->seoService->findPageSeo('home');
        $initialValues = (new SiteSettingFormResource($settings))->resolve($request);
        if ($homeSeo?->hero_headline) {
            $initialValues['hero_title'] = $homeSeo->hero_headline;
        }
        if ($homeSeo?->hero_body) {
            $initialValues['hero_subtitle'] = $homeSeo->hero_body;
        }

        return Inertia::render('Admin/Settings', [
            'mediaAssets' => $this->mediaStorage->listAvailableLocalMedia(),
            'availableRoutes' => $this->seoService->listAvailableStorefrontRoutes(),
            'initialValues' => $initialValues,
            'heroPreviewCategories' => $this->productQuery->listCachedCategorySummaries($request),
            'activeProductsCount' => Product::query()->where('status', ProductStatus::ACTIVE->value)->count(),
        ]);
    }

    public function update(
        SiteSettingsRequest $request,
        UpdateSiteSettingsAction $action,
    ): RedirectResponse {
        $action->execute($request->toDto(), $request->user()?->id);

        return back()->with('success', 'Global site & robots settings saved');
    }
}
