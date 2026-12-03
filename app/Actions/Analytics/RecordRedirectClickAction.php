<?php

declare(strict_types=1);

namespace App\Actions\Analytics;

use App\DTOs\Analytics\RedirectRequestData;
use App\DTOs\Analytics\RedirectResolutionData;
use App\Enums\MarketplacePlatform;
use App\Events\RedirectClickRecorded;
use App\Repositories\Contracts\AnalyticsRepositoryInterface;

final readonly class RecordRedirectClickAction
{
    public function __construct(
        private AnalyticsRepositoryInterface $analyticsRepository,
    ) {}

    public function execute(RedirectRequestData $data): RedirectResolutionData
    {
        $product = $this->analyticsRepository->findActiveRedirectTarget($data->slug);

        if ($product === null) {
            return new RedirectResolutionData(url: '/products', external: false);
        }

        $targetUrl = $data->platform === MarketplacePlatform::FLIPKART
            ? $product->flipkart_url
            : $product->amazon_url;

        if ($targetUrl === null || preg_match('/^https?:\/\//i', $targetUrl) !== 1) {
            return new RedirectResolutionData(url: "/products/{$product->slug}", external: false);
        }

        $click = $this->analyticsRepository->recordClickAndIncrement(
            product: $product,
            platform: $data->platform,
            targetUrl: $targetUrl,
            referrer: $data->referrer,
            userAgent: $data->userAgent,
        );

        RedirectClickRecorded::dispatch($click);

        return new RedirectResolutionData(url: $targetUrl, external: true);
    }
}
