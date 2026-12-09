<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\DTOs\Catalog\ProductFilterData;
use App\Enums\ProductStatus;
use App\Http\Resources\Catalog\CategorySummaryResource;
use App\Http\Resources\Catalog\ExplorerProductResource;
use App\Http\Resources\Catalog\ProductDetailResource;
use App\Services\Catalog\ProductQueryService;
use App\Services\SeoService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class StorefrontController extends Controller
{
    public function __construct(
        private readonly ProductQueryService $productQuery,
        private readonly SeoService $seoService,
    ) {}

    public function home(Request $request): Response
    {
        $settings = $this->seoService->getSiteSettings();
        $homeSeo = $this->seoService->findPageSeo('home');
        $categories = $this->productQuery->listActiveCategoriesWithCount();
        $products = $this->productQuery->paginate(new ProductFilterData(
            status: ProductStatus::ACTIVE->value,
            pageSize: 2000,
        ))->items();

        return Inertia::render('Storefront/Home', [
            'seo' => $this->seoService->buildPageMetadata('home', ['path' => '/']),
            'settings' => [
                'brandName' => $settings->brand_name,
                'heroBadge' => $settings->hero_badge,
                'heroTitle' => $homeSeo?->hero_headline ?: $settings->hero_title,
                'heroSubtitle' => $homeSeo?->hero_body ?: $settings->hero_subtitle,
                'heroImageUrl' => $settings->hero_image_url,
                'heroPrimaryCtaLabel' => $settings->hero_primary_cta_label,
                'heroPrimaryCtaHref' => $settings->hero_primary_cta_href,
                'heroSecondaryCtaLabel' => $settings->hero_secondary_cta_label,
                'heroSecondaryCtaHref' => $settings->hero_secondary_cta_href,
                'siteUrl' => $settings->site_url,
                'contactEmail' => $settings->contact_email,
                'defaultOgImage' => $this->seoService->resolveAbsoluteUrl($settings->site_url, $settings->default_og_image),
            ],
            'categories' => CategorySummaryResource::collection($categories)->resolve($request),
            'products' => ExplorerProductResource::collection($products)->resolve($request),
            'initialFilters' => ProductFilterData::extractStorefrontExplorerFilters($request),
        ]);
    }

    public function products(Request $request): Response
    {
        $pageSeo = $this->seoService->findPageSeo('products');
        $categories = $this->productQuery->listActiveCategoriesWithCount();
        $products = $this->productQuery->paginate(new ProductFilterData(
            status: ProductStatus::ACTIVE->value,
            pageSize: 2000,
        ))->items();

        return Inertia::render('Storefront/Products', [
            'seo' => $this->seoService->buildPageMetadata('products', [
                'title' => 'All Products',
                'path' => '/products',
            ]),
            'heroHeadline' => $pageSeo?->hero_headline ?: 'Radiant Product Catalog',
            'heroBody' => $pageSeo?->hero_body ?: 'Explore portable laptop tables, foldable wall desks, and floating wooden wall shelves.',
            'categories' => CategorySummaryResource::collection($categories)->resolve($request),
            'products' => ExplorerProductResource::collection($products)->resolve($request),
            'initialFilters' => ProductFilterData::extractStorefrontExplorerFilters($request),
        ]);
    }

    public function showProduct(Request $request, string $slug): Response
    {
        $product = $this->productQuery->findActiveBySlugOrFail($slug);
        $settings = $this->seoService->getSiteSettings();
        $related = $this->productQuery->listRelatedActive($product->id);

        return Inertia::render('Storefront/ProductShow', [
            'seo' => $this->seoService->buildProductMetadata($product, $settings),
            'brandName' => $settings->brand_name,
            'siteUrl' => $settings->site_url,
            'product' => (new ProductDetailResource($product))->resolve($request),
            'related' => ExplorerProductResource::collection($related)->resolve($request),
        ]);
    }

    public function about(): Response
    {
        $settings = $this->seoService->getSiteSettings();
        $aboutSeo = $this->seoService->findPageSeo('about');

        return Inertia::render('Storefront/About', [
            'seo' => $this->seoService->buildPageMetadata('about', [
                'title' => 'About Radiant',
                'path' => '/about',
            ]),
            'brandName' => $settings->brand_name,
            'heroHeadline' => $aboutSeo?->hero_headline ?: 'Built for Compact Spaces & Everyday Ergonomics',
            'heroBody' => $aboutSeo?->hero_body ?: 'Radiant designs practical workspace and home-organization furniture—including portable laptop tables, foldable wall desks, and decorative floating shelves.',
        ]);
    }
}
