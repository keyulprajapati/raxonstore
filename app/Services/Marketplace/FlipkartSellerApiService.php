<?php

declare(strict_types=1);

namespace App\Services\Marketplace;

use App\DTOs\Marketplace\SyncedMarketplaceProductData;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class FlipkartSellerApiService
{
    /**
     * @param  array<string, string>  $creds
     * @return array{ok: bool, message: string}
     */
    public function testConnection(array $creds): array
    {
        try {
            $this->getAccessToken($creds, forceRefresh: true);

            return [
                'ok' => true,
                'message' => 'Connected to Flipkart Seller API OAuth successfully.',
            ];
        } catch (\Throwable $e) {
            return [
                'ok' => false,
                'message' => $e->getMessage(),
            ];
        }
    }

    /**
     * @param  array<string, string>  $creds
     * @return list<SyncedMarketplaceProductData>
     */
    public function fetchProducts(array $creds): array
    {
        $token = $this->getAccessToken($creds);
        $baseUrl = rtrim($creds['base_url'] ?: 'https://api.flipkart.net/sellers', '/');

        $items = [];
        $nextPageUrl = null;
        $page = 0;

        do {
            $page++;
            $response = $nextPageUrl
                ? Http::withToken($token)->acceptJson()->timeout(30)->get($this->resolveUrl($baseUrl, $nextPageUrl))
                : Http::withToken($token)->acceptJson()->timeout(30)->post("{$baseUrl}/v3/listings/search", [
                    'filter' => [
                        'states' => ['ACTIVE'],
                    ],
                ]);

            if (! $response->successful()) {
                throw new RuntimeException('Flipkart listings API error ('.$response->status().'): '.$this->extractErrorMessage($response->json()));
            }

            $listings = (array) ($response->json('listings') ?? $response->json('data') ?? []);
            foreach ($listings as $listing) {
                if (! is_array($listing)) {
                    continue;
                }

                $fsn = trim((string) ($listing['fsn'] ?? $listing['productId'] ?? ''));
                $sku = trim((string) ($listing['sku'] ?? $listing['skuId'] ?? $fsn));
                $title = trim((string) ($listing['productTitle'] ?? $listing['title'] ?? ''));

                if ($fsn === '' || $title === '') {
                    continue;
                }

                $description = trim((string) ($listing['description'] ?? ''));
                $highlights = [];
                foreach ((array) ($listing['keyFeatures'] ?? $listing['highlights'] ?? []) as $feat) {
                    $text = trim((string) $feat);
                    if ($text !== '') {
                        $highlights[] = $text;
                    }
                }

                $images = [];
                foreach ((array) ($listing['images'] ?? []) as $img) {
                    $url = is_string($img) ? trim($img) : trim((string) ($img['url'] ?? ''));
                    if ($url !== '') {
                        $images[] = $url;
                    }
                }

                $items[] = new SyncedMarketplaceProductData(
                    platform: 'FLIPKART',
                    sku: $sku,
                    externalId: $fsn,
                    name: $title,
                    shortDescription: $description !== '' ? mb_substr(strip_tags($description), 0, 220) : null,
                    description: $description !== '' ? $description : null,
                    highlights: array_slice($highlights, 0, 8),
                    marketplaceUrl: "https://www.flipkart.com/product/p/itme?pid={$fsn}",
                    thumbnailUrl: $images[0] ?? null,
                    galleryUrls: array_slice($images, 0, 6),
                );
            }

            $nextPageUrl = $response->json('nextPageUrl');
        } while (is_string($nextPageUrl) && $nextPageUrl !== '' && $page < 20);

        return $items;
    }

    /**
     * @param  array<string, string>  $creds
     */
    public function getAccessToken(array $creds, bool $forceRefresh = false): string
    {
        $appId = trim((string) ($creds['app_id'] ?? ''));
        $appSecret = trim((string) ($creds['app_secret'] ?? ''));
        $oauthUrl = trim((string) ($creds['oauth_url'] ?: 'https://api.flipkart.net/oauth-service/oauth/token'));

        if ($appId === '' || $appSecret === '') {
            throw new RuntimeException('Flipkart Seller API App ID and App Secret are required.');
        }

        $cacheKey = 'flipkart_seller_token_'.sha1($appId);
        if (! $forceRefresh && Cache::has($cacheKey)) {
            return (string) Cache::get($cacheKey);
        }

        $response = Http::withBasicAuth($appId, $appSecret)
            ->acceptJson()
            ->timeout(20)
            ->get($oauthUrl, [
                'grant_type' => 'client_credentials',
                'scope' => 'Seller_Api',
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('Flipkart OAuth error ('.$response->status().'): '.$this->extractErrorMessage($response->json()));
        }

        $token = (string) $response->json('access_token', '');
        if ($token === '') {
            throw new RuntimeException('Flipkart OAuth did not return an access_token.');
        }

        $expiresIn = max(300, (int) $response->json('expires_in', 3600) - 300);
        Cache::put($cacheKey, $token, $expiresIn);

        return $token;
    }

    private function resolveUrl(string $baseUrl, string $nextPageUrl): string
    {
        if (str_starts_with($nextPageUrl, 'http://') || str_starts_with($nextPageUrl, 'https://')) {
            return $nextPageUrl;
        }

        return $baseUrl.'/'.ltrim($nextPageUrl, '/');
    }

    private function extractErrorMessage(mixed $json): string
    {
        if (! is_array($json)) {
            return 'Unexpected response.';
        }

        return (string) ($json['error_description'] ?? $json['message'] ?? $json['error'] ?? 'Unknown Flipkart API error');
    }
}
