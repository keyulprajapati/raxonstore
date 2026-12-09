<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Enums\MarketplacePlatform;
use App\Models\ActivityLog;
use App\Models\Product;
use App\Models\RedirectClick;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;

interface AnalyticsRepositoryInterface
{
    public function findActiveRedirectTarget(string $slug): ?Product;

    public function recordClickAndIncrement(
        Product $product,
        MarketplacePlatform $platform,
        string $targetUrl,
        string $referrer,
        string $userAgent,
    ): RedirectClick;

    /**
     * @return array{AMAZON: int, TOTAL: int}
     */
    public function clickCountsByPlatform(): array;

    /**
     * @return Collection<int, RedirectClick>
     */
    public function getClicksSince(Carbon $since): Collection;

    /**
     * @return Collection<int, Product>
     */
    public function listTopProducts(int $limit = 5): Collection;

    public function paginateTopProducts(int $page, int $pageSize): LengthAwarePaginator;

    /**
     * @return Collection<int, ActivityLog>
     */
    public function listRecentActivities(int $limit = 8): Collection;

    public function countIndexedProducts(): int;

    public function paginateRedirectClicks(int $page, int $pageSize): LengthAwarePaginator;
}
