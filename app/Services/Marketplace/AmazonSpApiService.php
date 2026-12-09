<?php

declare(strict_types=1);

namespace App\Services\Marketplace;

use App\DTOs\Marketplace\SyncedMarketplaceProductData;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class AmazonSpApiService
{
    /**
     * @param  array<string, string>  $creds
     * @return array{ok: bool, message: string}
     */
    public function testConnection(array $creds): array
    {
        try {
            $token = $this->getAccessToken($creds, forceRefresh: true);
            $endpoint = rtrim($creds['endpoint'] ?: 'https://sellingpartnerapi-eu.amazon.com', '/');

            $response = $this->spRequest($token)
                ->get("{$endpoint}/sellers/v1/marketplaceParticipations");

            if (! $response->successful()) {
                return [
                    'ok' => false,
                    'message' => 'SP-API error ('.$response->status().'): '.$this->extractErrorMessage($response->json()),
                ];
            }

            $count = count((array) $response->json('payload', []));

            return [
                'ok' => true,
                'message' => "Connected to Amazon SP-API ({$count} marketplace participation(s) found).",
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
        $endpoint = rtrim($creds['endpoint'] ?: 'https://sellingpartnerapi-eu.amazon.com', '/');
        $marketplaceId = $creds['marketplace_id'] ?: 'A21TJRUUN4KGV';

        $reportDocumentId = null;
        if (! app()->runningUnitTests()) {
            $recent = $this->spRequest($token)->get("{$endpoint}/reports/2021-06-30/reports", [
                'reportTypes' => 'GET_MERCHANT_LISTINGS_ALL_DATA',
                'processingStatuses' => 'DONE',
                'marketplaceIds' => $marketplaceId,
                'createdSince' => now()->subMinutes(45)->toIso8601String(),
                'pageSize' => 1,
            ]);
            if ($recent->successful()) {
                $candidateDocId = (string) $recent->json('reports.0.reportDocumentId', '');
                if ($candidateDocId !== '') {
                    $reportDocumentId = $candidateDocId;
                }
            }
        }

        if ($reportDocumentId === null) {
            $createReport = $this->spRequest($token)->post("{$endpoint}/reports/2021-06-30/reports", [
                'reportType' => 'GET_MERCHANT_LISTINGS_ALL_DATA',
                'marketplaceIds' => [$marketplaceId],
            ]);

            if (! $createReport->successful()) {
                $detail = $this->extractErrorMessage($createReport->json());
                if (str_contains($endpoint, 'sandbox.')) {
                    throw new RuntimeException(
                        "Amazon Static Sandbox does not support live product listing reports ({$detail}). "
                        .'Test Connection works in Sandbox, and live product sync requires Production SP-API access.'
                    );
                }

                throw new RuntimeException('Failed to request Amazon listings report: '.$detail);
            }

            $reportId = (string) $createReport->json('reportId', '');
            if ($reportId === '') {
                throw new RuntimeException('Amazon SP-API did not return a reportId.');
            }

            $reportDocumentId = $this->waitForReportDocument($token, $endpoint, $reportId);
        }
        $docResponse = $this->spRequest($token)->get("{$endpoint}/reports/2021-06-30/documents/{$reportDocumentId}");

        if (! $docResponse->successful()) {
            throw new RuntimeException('Failed to fetch Amazon report document metadata.');
        }

        $downloadUrl = (string) $docResponse->json('url', '');
        if ($downloadUrl === '') {
            throw new RuntimeException('Amazon report document URL was empty.');
        }

        $rawResponse = Http::timeout(60)->get($downloadUrl);
        if (! $rawResponse->successful()) {
            throw new RuntimeException('Failed to download Amazon listings report.');
        }

        $body = $rawResponse->body();
        if (strtoupper((string) $docResponse->json('compressionAlgorithm', '')) === 'GZIP') {
            $decoded = @gzdecode($body);
            if ($decoded !== false) {
                $body = $decoded;
            }
        }

        return $this->parseListingsTsv($body, $marketplaceId, $token, $endpoint);
    }

    /**
     * @param  array<string, string>  $creds
     */
    public function getAccessToken(array $creds, bool $forceRefresh = false): string
    {
        $clientId = trim((string) ($creds['client_id'] ?? ''));
        $clientSecret = trim((string) ($creds['client_secret'] ?? ''));
        $refreshToken = trim((string) ($creds['refresh_token'] ?? ''));

        if ($clientId === '' || $clientSecret === '' || $refreshToken === '') {
            throw new RuntimeException('Amazon SP-API credentials are incomplete.');
        }

        $cacheKey = 'amazon_sp_lwa_token_'.sha1($clientId.'|'.$refreshToken);
        if (! $forceRefresh && Cache::has($cacheKey)) {
            return (string) Cache::get($cacheKey);
        }

        $response = Http::asForm()
            ->timeout(20)
            ->post('https://api.amazon.com/auth/o2/token', [
                'grant_type' => 'refresh_token',
                'refresh_token' => $refreshToken,
                'client_id' => $clientId,
                'client_secret' => $clientSecret,
            ]);

        if (! $response->successful()) {
            throw new RuntimeException('Amazon LWA token error: '.$this->extractErrorMessage($response->json()));
        }

        $token = (string) $response->json('access_token', '');
        if ($token === '') {
            throw new RuntimeException('Amazon LWA did not return an access_token.');
        }

        $expiresIn = max(300, (int) $response->json('expires_in', 3600) - 300);
        Cache::put($cacheKey, $token, $expiresIn);

        return $token;
    }

    private function waitForReportDocument(string $token, string $endpoint, string $reportId): string
    {
        for ($attempt = 0; $attempt < 80; $attempt++) {
            $statusRes = $this->spRequest($token)->get("{$endpoint}/reports/2021-06-30/reports/{$reportId}");
            if (! $statusRes->successful()) {
                throw new RuntimeException('Failed to poll Amazon report status.');
            }

            $status = strtoupper((string) $statusRes->json('processingStatus', ''));
            if ($status === 'DONE') {
                $docId = (string) $statusRes->json('reportDocumentId', '');
                if ($docId === '') {
                    throw new RuntimeException('Amazon report finished without a reportDocumentId.');
                }

                return $docId;
            }

            if (in_array($status, ['CANCELLED', 'FATAL'], true)) {
                throw new RuntimeException("Amazon report processing failed with status: {$status}");
            }

            if (! app()->runningUnitTests()) {
                sleep(3);
            }
        }

        throw new RuntimeException('Timed out waiting for Amazon listings report.');
    }

    /**
     * @return list<SyncedMarketplaceProductData>
     */
    private function parseListingsTsv(string $tsv, string $marketplaceId, string $token, string $endpoint): array
    {
        $lines = preg_split("/\r\n|\n|\r/", trim($tsv)) ?: [];
        if (count($lines) < 2) {
            return [];
        }

        $firstLine = ltrim((string) array_shift($lines), "\xEF\xBB\xBF");
        $headers = array_map(
            static fn (string $h): string => strtolower(trim($h)),
            explode("\t", $firstLine)
        );

        $domain = $marketplaceId === 'ATVPDKIKX0DER' ? 'www.amazon.com' : 'www.amazon.in';
        $items = [];
        $seenAsins = [];
        $seenSkus = [];
        $catalogCalls = 0;

        foreach ($lines as $line) {
            if (trim($line) === '') {
                continue;
            }

            $cols = explode("\t", $line);
            $row = [];
            foreach ($headers as $idx => $key) {
                $row[$key] = trim((string) ($cols[$idx] ?? ''));
            }

            $asin = $row['asin1'] ?? ($row['product-id'] ?? '');
            $sku = $row['seller-sku'] ?? $asin;
            $name = $row['item-name'] ?? '';
            $status = strtolower($row['status'] ?? 'active');
            $qtyRaw = $row['quantity'] ?? '';
            $inStock = ($status === 'active') && ($qtyRaw === '' || (int) $qtyRaw > 0);

            if ($asin === '' || $name === '' || isset($seenAsins[$asin]) || ($sku !== '' && isset($seenSkus[$sku]))) {
                continue;
            }

            $seenAsins[$asin] = true;
            if ($sku !== '') {
                $seenSkus[$sku] = true;
            }

            $description = ($row['item-description'] ?? '') !== '' ? $row['item-description'] : null;
            $thumbnail = ($row['image-url'] ?? '') !== '' ? $row['image-url'] : null;
            $gallery = $thumbnail ? [$thumbnail] : [];
            $highlights = [];
            $categoryName = null;

            if ($inStock && $catalogCalls < 2000) {
                $catalogCalls++;
                if (! app()->runningUnitTests()) {
                    usleep(120000);
                }
                $catalog = $this->fetchCatalogDetails($token, $endpoint, $marketplaceId, $asin);
                if ($catalog['description'] !== null) {
                    $description = $catalog['description'];
                }
                if ($catalog['highlights'] !== []) {
                    $highlights = $catalog['highlights'];
                }
                if ($catalog['images'] !== []) {
                    $gallery = $catalog['images'];
                    $thumbnail = $gallery[0];
                }
                if ($catalog['categoryName'] !== null) {
                    $categoryName = $catalog['categoryName'];
                }
            }

            // Amazon suppresses listings missing a main image (shows "Currently unavailable" on storefront).
            if ($thumbnail === null) {
                $inStock = false;
            }

            $items[] = new SyncedMarketplaceProductData(
                platform: 'AMAZON',
                sku: $sku,
                externalId: $asin,
                name: $name,
                shortDescription: $description ? mb_substr(strip_tags($description), 0, 220) : null,
                description: $description,
                highlights: $highlights,
                marketplaceUrl: "https://{$domain}/dp/{$asin}",
                thumbnailUrl: $thumbnail,
                galleryUrls: $gallery,
                categoryName: $categoryName,
                inStock: $inStock,
            );
        }

        return $items;
    }

    /**
     * @return array{description: ?string, highlights: list<string>, images: list<string>, categoryName: ?string}
     */
    private function fetchCatalogDetails(string $token, string $endpoint, string $marketplaceId, string $asin): array
    {
        try {
            $res = $this->spRequest($token)->get("{$endpoint}/catalog/2022-04-01/items/{$asin}", [
                'marketplaceIds' => $marketplaceId,
                'includedData' => 'summaries,attributes,images,productTypes',
            ]);

            if (! $res->successful()) {
                return ['description' => null, 'highlights' => [], 'images' => [], 'categoryName' => null];
            }

            $bullets = [];
            foreach ((array) $res->json('attributes.bullet_point', []) as $bullet) {
                $val = trim((string) ($bullet['value'] ?? ''));
                if ($val !== '') {
                    $bullets[] = $val;
                }
            }

            $desc = null;
            $descEntries = (array) $res->json('attributes.product_description', []);
            if ($descEntries !== []) {
                $candidate = trim((string) ($descEntries[0]['value'] ?? ''));
                $desc = $candidate !== '' ? $candidate : null;
            }

            $imagesByKey = [];
            foreach ((array) $res->json('images', []) as $group) {
                foreach ((array) ($group['images'] ?? []) as $img) {
                    $link = trim((string) ($img['link'] ?? ''));
                    $variant = strtoupper((string) ($img['variant'] ?? ''));
                    if ($link === '' || ($variant !== 'MAIN' && ! str_starts_with($variant, 'PT'))) {
                        continue;
                    }

                    $canonical = preg_replace('/\._[^\/]+_\.(jpg|jpeg|png|webp)(\?.*)?$/i', '.$1', $link) ?? $link;
                    $pixels = ((int) ($img['width'] ?? 0)) * ((int) ($img['height'] ?? 0));
                    if ($pixels > 0) {
                        $score = $pixels;
                    } elseif (preg_match('/\._[^\/]+_\./', $link) !== 1) {
                        $score = PHP_INT_MAX;
                    } elseif (preg_match('/\._[^\/]*?(?:SL|SX|SY|SR|UX|UY|SS)(\d+)/i', $link, $m) === 1) {
                        $score = ((int) $m[1]) * ((int) $m[1]);
                    } else {
                        $score = 100;
                    }

                    if (! isset($imagesByKey[$canonical]) || $score > $imagesByKey[$canonical]['score']) {
                        $imagesByKey[$canonical] = ['url' => $link, 'score' => $score];
                    }
                }
            }
            $images = array_map(static fn (array $entry): string => $entry['url'], array_values($imagesByKey));

            $categoryName = null;
            $browseName = trim((string) $res->json('summaries.0.browseClassification.displayName', ''));
            if ($browseName !== '') {
                $categoryName = $browseName;
            } else {
                $productType = trim((string) $res->json('productTypes.0.productType', ''));
                if ($productType !== '') {
                    $categoryName = \Illuminate\Support\Str::headline(strtolower($productType));
                }
            }

            return [
                'description' => $desc,
                'highlights' => array_slice(array_values(array_unique($bullets)), 0, 8),
                'images' => array_slice($images, 0, 8),
                'categoryName' => $categoryName,
            ];
        } catch (\Throwable) {
            return ['description' => null, 'highlights' => [], 'images' => [], 'categoryName' => null];
        }
    }

    private function spRequest(string $token): PendingRequest
    {
        return Http::withHeaders([
            'x-amz-access-token' => $token,
            'Accept' => 'application/json',
        ])->timeout(30);
    }

    private function extractErrorMessage(mixed $json): string
    {
        if (! is_array($json)) {
            return 'Unexpected response.';
        }

        if (isset($json['error_description'])) {
            return (string) $json['error_description'];
        }

        if (isset($json['errors'][0]['message'])) {
            return (string) $json['errors'][0]['message'];
        }

        return (string) ($json['message'] ?? 'Unknown Amazon SP-API error');
    }
}
