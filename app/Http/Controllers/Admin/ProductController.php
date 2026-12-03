<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Actions\Catalog\BulkUpdateProductStatusAction;
use App\Actions\Catalog\CreateProductAction;
use App\Actions\Catalog\DeleteProductAction;
use App\Actions\Catalog\UpdateProductAction;
use App\DTOs\Catalog\ProductFilterData;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\BulkProductStatusRequest;
use App\Http\Requests\Admin\ProductRequest;
use App\Http\Resources\Catalog\AdminProductRowResource;
use App\Http\Resources\Catalog\CategoryOptionResource;
use App\Http\Resources\Catalog\ProductFormResource;
use App\Models\Product;
use App\Services\Catalog\ProductQueryService;
use App\Services\Media\MediaStorageService;
use App\Services\SeoService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

final class ProductController extends Controller
{
    public function __construct(
        private readonly ProductQueryService $productQuery,
        private readonly MediaStorageService $mediaStorage,
        private readonly SeoService $seoService,
    ) {}

    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Product::class);

        $filters = ProductFilterData::fromAdminRequest($request);
        $paginator = $this->productQuery->paginate($filters);
        $categories = $this->productQuery->listCategoryOptions();

        return Inertia::render('Admin/Products/Index', [
            'products' => AdminProductRowResource::collection($paginator->items())->resolve($request),
            'categories' => CategoryOptionResource::collection($categories)->resolve($request),
            'initialQuery' => $filters->q,
            'initialStatus' => $filters->status,
            'initialCategory' => $filters->categoryId,
            'initialMarketplace' => $filters->marketplace,
            'initialSitemap' => $filters->sitemapFilter,
            'initialSort' => $filters->sort,
            'page' => $paginator->currentPage(),
            'pageSize' => $paginator->perPage(),
            'totalItems' => $paginator->total(),
            'counts' => $this->productQuery->statusCounts(),
        ]);
    }

    public function create(Request $request): Response
    {
        Gate::authorize('create', Product::class);

        $categories = $this->productQuery->listCategoryOptions();
        $firstCategoryId = $categories->first()?->id;

        return Inertia::render('Admin/Products/Form', [
            'mode' => 'create',
            'categories' => CategoryOptionResource::collection($categories)->resolve($request),
            'mediaAssets' => $this->mediaStorage->listAvailableLocalMedia(),
            'siteUrl' => $this->seoService->getSiteSettings()->site_url,
            'initialValues' => $this->productQuery->defaultFormValues(
                $firstCategoryId !== null ? (string) $firstCategoryId : null,
            ),
        ]);
    }

    public function store(ProductRequest $request, CreateProductAction $action): RedirectResponse
    {
        $product = $action->execute($request->toDto(), $request->user()?->id);

        return redirect("/admin/products/{$product->id}")
            ->with('success', 'Product created');
    }

    public function edit(Request $request, Product $product): Response
    {
        Gate::authorize('viewAny', Product::class);

        $product->load(['category', 'images' => static fn ($q) => $q->orderBy('sort_order')]);
        $categories = $this->productQuery->listCategoryOptions();

        return Inertia::render('Admin/Products/Form', [
            'mode' => 'edit',
            'productId' => (string) $product->id,
            'categories' => CategoryOptionResource::collection($categories)->resolve($request),
            'mediaAssets' => $this->mediaStorage->listAvailableLocalMedia(),
            'siteUrl' => $this->seoService->getSiteSettings()->site_url,
            'initialValues' => (new ProductFormResource($product))->resolve($request),
        ]);
    }

    public function update(
        ProductRequest $request,
        Product $product,
        UpdateProductAction $action,
    ): RedirectResponse {
        $action->execute($product, $request->toDto(), $request->user()?->id);

        return back()->with('success', 'Product updated');
    }

    public function destroy(
        Request $request,
        Product $product,
        DeleteProductAction $action,
    ): RedirectResponse {
        Gate::authorize('delete', $product);

        $action->execute($product, $request->user()?->id);

        return redirect('/admin/products')->with('success', 'Product deleted');
    }

    public function bulkStatus(
        BulkProductStatusRequest $request,
        BulkUpdateProductStatusAction $action,
    ): RedirectResponse {
        $dto = $request->toDto();
        $count = $action->execute($dto, $request->user()?->id);

        return back()->with('success', "Updated {$count} product(s) to {$dto->status->value}");
    }
}
