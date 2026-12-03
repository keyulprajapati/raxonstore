<?php

declare(strict_types=1);

namespace App\Repositories\Contracts;

use App\Models\Category;
use App\Models\CustomSitemapEntry;
use App\Models\PageSeo;
use App\Models\Product;
use App\Models\SiteSetting;
use Illuminate\Database\Eloquent\Collection;

interface SeoRepositoryInterface
{
    public function getOrCreateDefaultSettings(): SiteSetting;

    public function findPageSeoByKey(string $pageKey): ?PageSeo;

    public function findPageSeoById(int $id): ?PageSeo;

    /**
     * @return Collection<int, PageSeo>
     */
    public function listPageSeosOrdered(): Collection;

    /**
     * @return Collection<int, Category>
     */
    public function listCategoriesOrdered(): Collection;

    /**
     * @return Collection<int, Product>
     */
    public function listProductsOrdered(): Collection;

    /**
     * @return Collection<int, CustomSitemapEntry>
     */
    public function listCustomEntriesOrdered(): Collection;

    /**
     * @return array{
     *     settings: SiteSetting,
     *     pages: Collection<int, PageSeo>,
     *     categories: Collection<int, Category>,
     *     products: Collection<int, Product>,
     *     customEntries: Collection<int, CustomSitemapEntry>
     * }
     */
    public function getSitemapData(): array;

    /**
     * @return Collection<int, Category>
     */
    public function listActiveCategoriesForRoutes(): Collection;

    /**
     * @return Collection<int, Product>
     */
    public function listActiveProductsForRoutes(): Collection;
}
