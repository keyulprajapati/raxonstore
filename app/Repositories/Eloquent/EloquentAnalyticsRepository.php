<?php

declare(strict_types=1);

namespace App\Repositories\Eloquent;

use App\Enums\MarketplacePlatform;
use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\RedirectClick;
use App\Repositories\Contracts\AnalyticsRepositoryInterface;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

final class EloquentAnalyticsRepository implements AnalyticsRepositoryInterface
{
    public function findActiveRedirectTarget(string $slug): ?Product
    {
        return Product::query()
            ->active()
            ->where('slug', $slug)
            ->first(['id', 'slug', 'amazon_url']);
    }

    public function recordClickAndIncrement(
        Product $product,
        MarketplacePlatform $platform,
        string $targetUrl,
        string $referrer,
        string $userAgent,
    ): RedirectClick {
        return DB::transaction(static function () use ($product, $platform, $targetUrl, $referrer, $userAgent): RedirectClick {
            $click = RedirectClick::create([
                'product_id' => $product->id,
                'platform' => $platform,
                'target_url' => $targetUrl,
                'referrer' => $referrer,
                'user_agent' => $userAgent,
                'created_at' => now(),
            ]);

            Product::query()->whereKey($product->id)->increment('click_count');

            return $click;
        });
    }

    public function clickCountsByPlatform(): array
    {
        $counts = RedirectClick::query()
            ->selectRaw('platform, count(*) as total')
            ->groupBy('platform')
            ->pluck('total', 'platform');

        return [
            'AMAZON' => (int) ($counts[MarketplacePlatform::AMAZON->value] ?? 0),
            'TOTAL' => (int) $counts->sum(),
        ];
    }

    public function getClicksSince(Carbon $since): Collection
    {
        return RedirectClick::query()
            ->where('created_at', '>=', $since)
            ->get(['platform', 'created_at']);
    }

    public function listTopProducts(int $limit = 5): Collection
    {
        return Product::query()
            ->with('category:id,name,slug')
            ->orderByDesc('click_count')
            ->orderBy('sort_order')
            ->limit($limit)
            ->get();
    }

    public function paginateTopProducts(int $page, int $pageSize): LengthAwarePaginator
    {
        return Product::query()
            ->with('category:id,name,slug')
            ->orderByDesc('click_count')
            ->orderBy('sort_order')
            ->paginate($pageSize, ['*'], 'page', $page);
    }

    public function listRecentActivities(int $limit = 8): Collection
    {
        return ActivityLog::query()
            ->with('user:id,name,email')
            ->orderByDesc('created_at')
            ->limit($limit)
            ->get();
    }

    public function countIndexedProducts(): int
    {
        return Product::query()->indexedForSitemap()->count();
    }

    public function paginateRedirectClicks(int $page, int $pageSize): LengthAwarePaginator
    {
        return RedirectClick::query()
            ->with('product:id,name,slug')
            ->orderByDesc('created_at')
            ->paginate($pageSize, ['*'], 'page', $page);
    }
}
