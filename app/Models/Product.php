<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\ProductStatus;
use App\Enums\SitemapChangeFreq;
use App\Support\StorefrontCache;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::saved(static fn () => StorefrontCache::flushCatalog());
        static::deleted(static fn () => StorefrontCache::flushCatalog());
    }

    public const STATUSES = ['ACTIVE', 'DRAFT', 'ARCHIVED'];

    public const CHANGE_FREQS = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'];

    protected $fillable = [
        'name',
        'slug',
        'sku',
        'amazon_asin',
        'flipkart_fsn',
        'short_description',
        'description',
        'highlights',
        'specifications',
        'amazon_url',
        'flipkart_url',
        'thumbnail_url',
        'status',
        'is_featured',
        'sort_order',
        'category_id',
        'seo_title',
        'seo_description',
        'seo_keywords',
        'og_image',
        'canonical_url',
        'no_index',
        'include_in_sitemap',
        'sitemap_priority',
        'sitemap_change_freq',
        'click_count',
    ];

    protected function casts(): array
    {
        return [
            'highlights' => 'array',
            'specifications' => 'array',
            'status' => ProductStatus::class,
            'is_featured' => 'boolean',
            'sort_order' => 'integer',
            'no_index' => 'boolean',
            'include_in_sitemap' => 'boolean',
            'sitemap_priority' => 'float',
            'sitemap_change_freq' => SitemapChangeFreq::class,
            'click_count' => 'integer',
        ];
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)->orderBy('sort_order');
    }

    public function clicks(): HasMany
    {
        return $this->hasMany(RedirectClick::class);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('status', ProductStatus::ACTIVE->value);
    }

    public function scopeFeatured(Builder $query): Builder
    {
        return $query->where('is_featured', true);
    }

    public function scopeIndexedForSitemap(Builder $query): Builder
    {
        return $query->active()
            ->where('include_in_sitemap', true)
            ->where('no_index', false);
    }
}
