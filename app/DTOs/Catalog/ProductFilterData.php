<?php

declare(strict_types=1);

namespace App\DTOs\Catalog;

use Illuminate\Http\Request;

final readonly class ProductFilterData
{
    private const ALLOWED_MARKETPLACES = ['AMAZON', 'FLIPKART'];

    private const ALLOWED_SITEMAP = ['INDEXED', 'EXCLUDED'];

    private const ALLOWED_SORTS = ['default', 'newest', 'popular', 'name_asc', 'name_desc'];

    public function __construct(
        public string $q = '',
        public string $status = 'ALL',
        public string $categoryId = 'ALL',
        public string $categorySlug = 'ALL',
        public string $marketplace = 'ALL',
        public string $sitemapFilter = 'ALL',
        public bool $featuredOnly = false,
        public string $sort = 'default',
        public int $page = 1,
        public int $pageSize = 20,
        public bool $includeImages = false,
    ) {}

    public static function fromAdminRequest(Request $request): self
    {
        $marketplace = strtoupper((string) $request->query('marketplace', 'ALL'));
        if (! in_array($marketplace, self::ALLOWED_MARKETPLACES, true)) {
            $marketplace = 'ALL';
        }

        $sitemapFilter = strtoupper((string) $request->query('sitemap', 'ALL'));
        if (! in_array($sitemapFilter, self::ALLOWED_SITEMAP, true)) {
            $sitemapFilter = 'ALL';
        }

        $sort = (string) $request->query('sort', 'default');
        if (! in_array($sort, self::ALLOWED_SORTS, true)) {
            $sort = 'default';
        }

        return new self(
            q: trim((string) $request->query('q', '')),
            status: strtoupper((string) $request->query('status', 'ALL')),
            categoryId: trim((string) $request->query('category', 'ALL')),
            marketplace: $marketplace,
            sitemapFilter: $sitemapFilter,
            sort: $sort,
            page: max(1, (int) $request->query('page', 1)),
            pageSize: min(100, max(1, (int) $request->query('pageSize', 20))),
        );
    }

    /**
     * @return array{q: string, category: string, marketplace: string, featured: bool, sort: string}
     */
    public static function extractStorefrontExplorerFilters(Request $request): array
    {
        $marketplace = strtoupper((string) $request->query('marketplace', 'ALL'));
        if (! in_array($marketplace, self::ALLOWED_MARKETPLACES, true)) {
            $marketplace = 'ALL';
        }

        $sort = (string) $request->query('sort', 'default');
        if (! in_array($sort, self::ALLOWED_SORTS, true)) {
            $sort = 'default';
        }

        $featured = $request->query('featured');

        return [
            'q' => trim((string) $request->query('q', '')),
            'category' => trim((string) $request->query('category', '')),
            'marketplace' => $marketplace,
            'featured' => $featured === '1' || $featured === 'true',
            'sort' => $sort,
        ];
    }
}
