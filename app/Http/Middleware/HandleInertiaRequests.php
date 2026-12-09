<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Enums\ProductStatus;
use App\Http\Resources\AdminUserResource;
use App\Http\Resources\Seo\StorefrontSettingsResource;
use App\Models\Category;
use App\Models\Product;
use App\Services\SeoService;
use Illuminate\Http\Request;
use Inertia\Middleware;

final class HandleInertiaRequests extends Middleware
{
    protected $rootView = 'app';

    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $isAdminRoute = $request->is('admin') || $request->is('admin/*');

        $settings = null;
        try {
            $settings = app(SeoService::class)->getSiteSettings();
        } catch (\Throwable) {
            $settings = null;
        }

        $navCategories = [];
        try {
            $navCategories = Category::query()
                ->where('is_active', true)
                ->whereHas('products', static fn ($q) => $q->where('status', ProductStatus::ACTIVE->value))
                ->withCount(['products' => static fn ($q) => $q->where('status', ProductStatus::ACTIVE->value)])
                ->addSelect([
                    'fallback_image_url' => Product::query()
                        ->select('thumbnail_url')
                        ->whereColumn('category_id', 'categories.id')
                        ->where('status', ProductStatus::ACTIVE->value)
                        ->whereNotNull('thumbnail_url')
                        ->where('thumbnail_url', '!=', '')
                        ->where('thumbnail_url', '!=', '/images/placeholder-product.png')
                        ->orderByDesc('is_featured')
                        ->orderBy('sort_order')
                        ->orderBy('id')
                        ->limit(1),
                ])
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'name', 'slug', 'image_url'])
                ->map(fn (Category $c): array => [
                    'id' => (string) $c->id,
                    'name' => $c->name,
                    'slug' => $c->slug,
                    'imageUrl' => $c->image_url ?: (string) ($c->fallback_image_url ?? ''),
                    'count' => (int) $c->products_count,
                ])
                ->values()
                ->all();
        } catch (\Throwable) {
            $navCategories = [];
        }

        $navProducts = [];
        try {
            $navProducts = Product::query()
                ->with('category:id,name')
                ->where('status', ProductStatus::ACTIVE->value)
                ->orderByDesc('is_featured')
                ->orderBy('sort_order')
                ->orderBy('name')
                ->limit(24)
                ->get(['id', 'name', 'slug', 'thumbnail_url', 'category_id', 'is_featured'])
                ->map(fn (Product $p): array => [
                    'id' => (string) $p->id,
                    'name' => $p->name,
                    'slug' => $p->slug,
                    'thumbnailUrl' => $p->thumbnail_url ?? '',
                    'categoryName' => $p->category?->name ?? '',
                    'isFeatured' => (bool) $p->is_featured,
                ])
                ->values()
                ->all();
        } catch (\Throwable) {
            $navProducts = [];
        }

        return [
            ...parent::share($request),
            'name' => $settings?->brand_name ?? config('app.name', 'Radiant'),
            'auth' => [
                'user' => $user !== null ? (new AdminUserResource($user))->resolve($request) : null,
                'permissions' => [
                    'canManage' => $user?->can('admin-manage') ?? false,
                ],
            ],
            'storefront' => $settings !== null
                ? [
                    ...(new StorefrontSettingsResource($settings))->resolve($request),
                    'categories' => $navCategories,
                    'products' => $navProducts,
                ]
                : null,
            'adminMeta' => $isAdminRoute ? [
                'brandName' => $settings?->brand_name ?? 'Radiant',
                'activeProductsCount' => Product::query()
                    ->where('status', ProductStatus::ACTIVE->value)
                    ->count(),
            ] : null,
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
            ],
        ];
    }
}
