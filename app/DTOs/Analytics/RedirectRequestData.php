<?php

declare(strict_types=1);

namespace App\DTOs\Analytics;

use App\Enums\MarketplacePlatform;
use Illuminate\Http\Request;

final readonly class RedirectRequestData
{
    public function __construct(
        public string $slug,
        public MarketplacePlatform $platform,
        public string $referrer,
        public string $userAgent,
    ) {}

    public static function fromRequest(Request $request, string $slug): self
    {
        $platformParam = strtolower((string) $request->query('platform', 'amazon'));
        $platform = $platformParam === 'flipkart'
            ? MarketplacePlatform::FLIPKART
            : MarketplacePlatform::AMAZON;

        return new self(
            slug: $slug,
            platform: $platform,
            referrer: (string) ($request->headers->get('referer') ?? ''),
            userAgent: mb_substr((string) ($request->userAgent() ?? ''), 0, 240),
        );
    }
}
