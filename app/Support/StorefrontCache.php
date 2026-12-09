<?php

declare(strict_types=1);

namespace App\Support;

use Illuminate\Support\Facades\Cache;

final class StorefrontCache
{
    public const TTL_SECONDS = 300;

    private const SITE_SETTINGS_KEY = 'storefront:site_settings';

    private const PAGE_SEOS_KEY = 'storefront:page_seos';

    private const CATEGORIES_SUMMARY_KEY = 'storefront:categories_summary';

    private const NAV_CATEGORIES_KEY = 'storefront:nav_categories';

    private const NAV_PRODUCTS_KEY = 'storefront:nav_products';

    private const EXPLORER_PRODUCTS_KEY = 'storefront:explorer_products';

    /** @var array<int, array<string, mixed>> */
    private static array $memo = [];

    public static function rememberSiteSettings(callable $resolver): mixed
    {
        return self::remember(self::SITE_SETTINGS_KEY, $resolver);
    }

    public static function rememberPageSeos(callable $resolver): mixed
    {
        return self::remember(self::PAGE_SEOS_KEY, $resolver);
    }

    public static function rememberCategoriesSummary(callable $resolver): mixed
    {
        return self::remember(self::CATEGORIES_SUMMARY_KEY, $resolver);
    }

    public static function rememberNavCategories(callable $resolver): mixed
    {
        return self::remember(self::NAV_CATEGORIES_KEY, $resolver);
    }

    public static function rememberNavProducts(callable $resolver): mixed
    {
        return self::remember(self::NAV_PRODUCTS_KEY, $resolver);
    }

    public static function rememberExplorerProducts(callable $resolver): mixed
    {
        return self::remember(self::EXPLORER_PRODUCTS_KEY, $resolver);
    }

    public static function flushCatalog(): void
    {
        $appId = spl_object_id(app());
        foreach ([
            self::CATEGORIES_SUMMARY_KEY,
            self::NAV_CATEGORIES_KEY,
            self::NAV_PRODUCTS_KEY,
            self::EXPLORER_PRODUCTS_KEY,
        ] as $key) {
            unset(self::$memo[$appId][$key]);
            Cache::forget($key);
        }
    }

    public static function flushSeo(): void
    {
        $appId = spl_object_id(app());
        foreach ([self::SITE_SETTINGS_KEY, self::PAGE_SEOS_KEY] as $key) {
            unset(self::$memo[$appId][$key]);
            Cache::forget($key);
        }
    }

    public static function flushAll(): void
    {
        self::$memo = [];
        self::flushCatalog();
        self::flushSeo();
    }

    private static function remember(string $key, callable $resolver): mixed
    {
        $appId = spl_object_id(app());
        if (isset(self::$memo[$appId]) && array_key_exists($key, self::$memo[$appId])) {
            return self::$memo[$appId][$key];
        }

        $value = Cache::remember($key, self::TTL_SECONDS, $resolver);
        self::$memo[$appId][$key] = $value;

        return $value;
    }
}
