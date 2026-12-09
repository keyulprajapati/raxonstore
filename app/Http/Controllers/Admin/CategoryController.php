<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Catalog\DeleteCategoryAction;
use App\Actions\Catalog\UpsertCategoryAction;
use App\Enums\SitemapChangeFreq;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\CategoryRequest;
use App\Http\Resources\Catalog\CategoryResource;
use App\Models\Category;
use App\Services\Catalog\ProductQueryService;
use App\Services\Media\MediaStorageService;
use App\Services\SeoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class CategoryController extends Controller
{
    public function __construct(
        private readonly ProductQueryService $productQuery,
        private readonly MediaStorageService $mediaStorage,
        private readonly SeoService $seoService,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Category::class);

        $categories = $this->productQuery->listAllCategoriesWithCount();

        return Inertia::render('Admin/Categories', [
            'categories' => CategoryResource::collection($categories)->resolve($request),
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Category::class);

        return Inertia::render('Admin/Categories/Form', [
            'mode' => 'create',
            'mediaAssets' => $this->mediaStorage->listAvailableLocalMedia(),
            'siteUrl' => $this->seoService->getSiteSettings()->site_url,
            'initialValues' => [
                'name' => '',
                'slug' => '',
                'description' => '',
                'image_url' => '',
                'seo_title' => '',
                'seo_description' => '',
                'include_in_sitemap' => true,
                'sitemap_priority' => 0.7,
                'sitemap_change_freq' => SitemapChangeFreq::WEEKLY->value,
                'sort_order' => 0,
                'is_active' => true,
            ],
        ]);
    }

    public function store(CategoryRequest $request, UpsertCategoryAction $action): RedirectResponse
    {
        $category = $action->execute(null, $request->toDto(), $request->user()?->id);

        return redirect("/admin/categories/{$category->id}")
            ->with('success', 'Category created');
    }

    public function edit(Request $request, Category $category): Response
    {
        Gate::authorize('update', $category);

        $category->loadCount('products');
        $freq = $category->sitemap_change_freq instanceof SitemapChangeFreq
            ? $category->sitemap_change_freq->value
            : (string) $category->sitemap_change_freq;

        return Inertia::render('Admin/Categories/Form', [
            'mode' => 'edit',
            'categoryId' => (string) $category->id,
            'productCount' => (int) ($category->products_count ?? 0),
            'mediaAssets' => $this->mediaStorage->listAvailableLocalMedia(),
            'siteUrl' => $this->seoService->getSiteSettings()->site_url,
            'initialValues' => [
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description ?? '',
                'image_url' => $category->image_url ?? '',
                'seo_title' => $category->seo_title ?? '',
                'seo_description' => $category->seo_description ?? '',
                'include_in_sitemap' => (bool) $category->include_in_sitemap,
                'sitemap_priority' => (float) $category->sitemap_priority,
                'sitemap_change_freq' => $freq,
                'sort_order' => (int) $category->sort_order,
                'is_active' => (bool) $category->is_active,
            ],
        ]);
    }

    public function update(
        CategoryRequest $request,
        Category $category,
        UpsertCategoryAction $action,
    ): RedirectResponse {
        $action->execute($category, $request->toDto(), $request->user()?->id);

        return back()->with('success', 'Category updated');
    }

    public function destroy(
        Request $request,
        Category $category,
        DeleteCategoryAction $action,
    ): RedirectResponse {
        Gate::authorize('delete', $category);

        $action->execute($category, $request->user()?->id);

        return redirect('/admin/categories')->with('success', 'Category deleted');
    }
}
