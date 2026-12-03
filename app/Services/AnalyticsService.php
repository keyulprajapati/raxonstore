<?php

declare(strict_types=1);

namespace App\Services;

use App\Enums\MarketplacePlatform;
use App\Models\RedirectClick;
use App\Repositories\Contracts\AnalyticsRepositoryInterface;
use App\Repositories\Contracts\ProductRepositoryInterface;
use App\Services\Media\MediaStorageService;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Support\Carbon;

final readonly class AnalyticsService
{
    public const CLICK_CHART_DAYS = 14;

    public function __construct(
        private AnalyticsRepositoryInterface $analyticsRepository,
        private ProductRepositoryInterface $productRepository,
        private MediaStorageService $mediaStorage,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function getDashboardStats(): array
    {
        $since = now()->subDays(self::CLICK_CHART_DAYS);

        $productCounts = $this->productRepository->statusCounts();
        $clickCounts = $this->analyticsRepository->clickCountsByPlatform();
        $clicksLast14Days = $this->analyticsRepository->getClicksSince($since);

        return [
            'totalProducts' => $productCounts['ALL'],
            'activeProducts' => $productCounts['ACTIVE'],
            'draftProducts' => $productCounts['DRAFT'],
            'totalClicks' => $clickCounts['TOTAL'],
            'amazonClicks' => $clickCounts['AMAZON'],
            'flipkartClicks' => $clickCounts['FLIPKART'],
            'topProducts' => $this->analyticsRepository->listTopProducts(5),
            'recentActivities' => $this->analyticsRepository->listRecentActivities(8),
            'chartData' => $this->buildChartData($clicksLast14Days),
            'indexedPagesCount' => $this->analyticsRepository->countIndexedProducts(),
            'mediaCount' => $this->mediaStorage->countAvailableLocalMedia(),
        ];
    }

    public function listRedirectClicksPaginated(int $page = 1, int $pageSize = 20): LengthAwarePaginator
    {
        return $this->analyticsRepository->paginateRedirectClicks(
            page: max(1, $page),
            pageSize: min(100, max(1, $pageSize)),
        );
    }

    /**
     * @param  iterable<RedirectClick>  $clicks
     * @return list<array{date: string, amazon: int, flipkart: int}>
     */
    private function buildChartData(iterable $clicks): array
    {
        $dayMap = [];
        for ($i = self::CLICK_CHART_DAYS - 1; $i >= 0; $i--) {
            $label = Carbon::now()->subDays($i)->format('d M');
            $dayMap[$label] = ['date' => $label, 'amazon' => 0, 'flipkart' => 0];
        }

        foreach ($clicks as $click) {
            $label = Carbon::parse($click->created_at)->format('d M');
            if (! isset($dayMap[$label])) {
                continue;
            }

            if ($click->platform === MarketplacePlatform::FLIPKART) {
                $dayMap[$label]['flipkart']++;
            } else {
                $dayMap[$label]['amazon']++;
            }
        }

        return array_values($dayMap);
    }
}
