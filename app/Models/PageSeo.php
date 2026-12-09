<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SitemapChangeFreq;
use App\Support\StorefrontCache;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PageSeo extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::saved(static fn () => StorefrontCache::flushSeo());
        static::deleted(static fn () => StorefrontCache::flushSeo());
    }

    protected $fillable = [
        'page_key',
        'path',
        'title',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'og_title',
        'og_description',
        'og_image',
        'canonical_url',
        'no_index',
        'no_follow',
        'structured_data_json',
        'hero_headline',
        'hero_body',
        'include_in_sitemap',
        'sitemap_priority',
        'sitemap_change_freq',
    ];

    protected function casts(): array
    {
        return [
            'no_index' => 'boolean',
            'no_follow' => 'boolean',
            'include_in_sitemap' => 'boolean',
            'sitemap_priority' => 'float',
            'sitemap_change_freq' => SitemapChangeFreq::class,
        ];
    }

    public function scopeIndexedForSitemap(Builder $query): Builder
    {
        return $query->where('include_in_sitemap', true)->where('no_index', false);
    }
}
