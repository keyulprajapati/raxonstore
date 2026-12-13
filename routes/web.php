<?php

use App\Http\Controllers\Admin\AnalyticsController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\GuideController;
use App\Http\Controllers\Admin\JobMonitorController;
use App\Http\Controllers\Admin\MarketplaceSyncController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\ProductController;
use App\Http\Controllers\Admin\SeoController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\SitemapController;
use App\Http\Controllers\MediaUploadController;
use App\Http\Controllers\RedirectController;
use App\Http\Controllers\SeoFeedController;
use App\Http\Controllers\StorefrontController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public Storefront
Route::get('/', [StorefrontController::class, 'home'])->name('home');
Route::get('/products', [StorefrontController::class, 'products'])->name('products.index');
Route::get('/products/{slug}', [StorefrontController::class, 'showProduct'])->name('products.show');
Route::get('/about', [StorefrontController::class, 'about'])->name('about');
Route::post('/api/subscribe', function (Request $request) {
    if ($request->filled('website')) {
        return response()->json(['ok' => true]);
    }

    $validated = $request->validate([
        'email' => ['required', 'string', 'email', 'max:254'],
    ]);

    return response()->json(['ok' => true, 'email' => strtolower($validated['email'])]);
})->middleware('throttle:10,1')->name('newsletter.subscribe');

// Outbound Marketplace Redirect Tracking
Route::get('/go/{slug}', [RedirectController::class, 'redirect'])->name('go.redirect');

// Dynamic SEO Feeds
Route::get('/sitemap.xml', [SeoFeedController::class, 'sitemap'])->name('seo.sitemap');
Route::get('/robots.txt', [SeoFeedController::class, 'robots'])->name('seo.robots');

// Local Media Uploads & Serving
Route::get('/api/uploads/{path}', [MediaUploadController::class, 'show'])
    ->where('path', '.*')
    ->name('media.show');

Route::post('/api/upload', [MediaUploadController::class, 'store'])
    ->middleware(['auth', 'admin.role:OWNER,ADMIN'])
    ->name('media.upload');

// Admin Authentication
Route::get('/admin', fn () => redirect('/admin/dashboard'))->name('admin.index');
Route::get('/admin/login', [AuthController::class, 'create'])->name('admin.login');
Route::post('/admin/login', [AuthController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('admin.login.store');
Route::post('/admin/logout', [AuthController::class, 'destroy'])->name('admin.logout');
Route::post('/api/admin/logout', [AuthController::class, 'destroy'])->name('api.admin.logout');

// Protected Admin Panel
Route::prefix('admin')
    ->middleware(['auth', 'admin.role:OWNER,ADMIN,STAFF'])
    ->name('admin.')
    ->group(function (): void {
        Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
        Route::get('/products', [ProductController::class, 'index'])->name('products.index');
        Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
        Route::get('/seo', [SeoController::class, 'index'])->name('seo.index');
        Route::get('/sitemaps', [SitemapController::class, 'index'])->name('sitemaps.index');
        Route::get('/analytics', [AnalyticsController::class, 'index'])->name('analytics.index');
        Route::get('/media', [MediaController::class, 'index'])->name('media.index');
        Route::get('/marketplace-sync', [MarketplaceSyncController::class, 'index'])->name('marketplace-sync.index');
        Route::get('/jobs', [JobMonitorController::class, 'index'])->name('jobs.index');
        Route::get('/settings', [SettingsController::class, 'index'])->name('settings.index');
        Route::get('/manuals', [GuideController::class, 'manuals'])->name('manuals.index');
        Route::get('/guides/user-manual.pdf', [GuideController::class, 'userManualPdf'])->name('guides.user-manual.pdf');
        Route::get('/guides/user-manual', [GuideController::class, 'userManual'])->name('guides.user-manual');
        Route::get('/guides/product-sync-logic.pdf', [GuideController::class, 'productSyncLogicPdf'])->name('guides.product-sync-logic.pdf');
        Route::get('/guides/product-sync-logic', [GuideController::class, 'productSyncLogic'])->name('guides.product-sync-logic');
        Route::get('/guides/modules/{module}.pdf', [GuideController::class, 'moduleGuidePdf'])->name('guides.module.pdf');
        Route::get('/guides/modules/{module}', [GuideController::class, 'moduleGuide'])->name('guides.module');

        // Mutations restricted to OWNER and ADMIN (matching requireRole(["OWNER", "ADMIN"]))
        Route::middleware('admin.role:OWNER,ADMIN')->group(function (): void {
            Route::get('/products/new', [ProductController::class, 'create'])->name('products.create');
            Route::post('/products', [ProductController::class, 'store'])->name('products.store');
            Route::post('/products/bulk-status', [ProductController::class, 'bulkStatus'])->name('products.bulk-status');
            Route::get('/products/{product}', [ProductController::class, 'edit'])->name('products.edit');
            Route::put('/products/{product}', [ProductController::class, 'update'])->name('products.update');
            Route::delete('/products/{product}', [ProductController::class, 'destroy'])->name('products.destroy');

            Route::get('/categories/new', [CategoryController::class, 'create'])->name('categories.create');
            Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
            Route::get('/categories/{category}', [CategoryController::class, 'edit'])->name('categories.edit');
            Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
            Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

            Route::post('/seo', [SeoController::class, 'upsert'])->name('seo.upsert');
            Route::delete('/seo/{pageSeo}', [SeoController::class, 'destroy'])->name('seo.destroy');

            Route::post('/sitemaps/custom', [SitemapController::class, 'storeCustom'])->name('sitemaps.custom.store');
            Route::patch('/sitemaps/control', [SitemapController::class, 'updateControl'])->name('sitemaps.control');
            Route::delete('/sitemaps/custom/{entry}', [SitemapController::class, 'destroyCustom'])->name('sitemaps.custom.destroy');

            Route::delete('/media/{asset}', [MediaController::class, 'destroy'])->name('media.destroy');

            Route::put('/settings', [SettingsController::class, 'update'])->name('settings.update');
            Route::put('/analytics/config', [AnalyticsController::class, 'updateConfig'])->name('analytics.config');

            Route::put('/marketplace-sync/{platform}', [MarketplaceSyncController::class, 'update'])->name('marketplace-sync.update');
            Route::post('/marketplace-sync/{platform}/test', [MarketplaceSyncController::class, 'test'])->name('marketplace-sync.test');
            Route::post('/marketplace-sync/{platform}/sync', [MarketplaceSyncController::class, 'sync'])->name('marketplace-sync.sync');

            Route::post('/jobs/retry-all', [JobMonitorController::class, 'retryAllFailed'])->name('jobs.retry-all');
            Route::post('/jobs/flush', [JobMonitorController::class, 'flushFailed'])->name('jobs.flush');
            Route::post('/jobs/{id}/retry', [JobMonitorController::class, 'retryFailed'])->name('jobs.retry');
            Route::delete('/jobs/{id}', [JobMonitorController::class, 'forgetFailed'])->name('jobs.forget');

            // Internal setup guides (files in resources/docs, not public)
            Route::get('/guides/amazon-sync', [GuideController::class, 'amazonSync'])->name('guides.amazon-sync');
            Route::get('/guides/amazon-sync.pdf', [GuideController::class, 'amazonSyncPdf'])->name('guides.amazon-sync.pdf');
            Route::get('/guides/amazon-keys', [GuideController::class, 'amazonKeys'])->name('guides.amazon-keys');
            Route::get('/guides/amazon-keys.pdf', [GuideController::class, 'amazonKeysPdf'])->name('guides.amazon-keys.pdf');
        });
    });
