<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\SitemapChangeFreq;
use App\Support\StorefrontCache;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::saved(static fn () => StorefrontCache::flushCatalog());
        static::deleted(static fn () => StorefrontCache::flushCatalog());
    }

    protected $fillable = [
        'name',
        'slug',
        'description',
        'image_url',
        'seo_title',
        'seo_description',
        'include_in_sitemap',
        'sitemap_priority',
        'sitemap_change_freq',
        'sort_order',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'include_in_sitemap' => 'boolean',
            'sitemap_priority' => 'float',
            'sitemap_change_freq' => SitemapChangeFreq::class,
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function products(): HasMany
    {
        return $this->hasMany(Product::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeIndexedForSitemap(Builder $query): Builder
    {
        return $query->active()->where('include_in_sitemap', true);
    }
}
