<?php

declare(strict_types=1);

namespace App\Models;

use App\Support\StorefrontCache;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SiteSetting extends Model
{
    use HasFactory;

    protected static function booted(): void
    {
        static::saved(static fn () => StorefrontCache::flushSeo());
        static::deleted(static fn () => StorefrontCache::flushSeo());
    }

    protected $fillable = [
        'setting_key',
        'brand_name',
        'tagline',
        'header_cta_label',
        'header_cta_href',
        'header_nav_links',
        'hero_badge',
        'hero_title',
        'hero_subtitle',
        'hero_image_url',
        'hero_primary_cta_label',
        'hero_primary_cta_href',
        'hero_secondary_cta_label',
        'hero_secondary_cta_href',
        'site_url',
        'default_seo_title',
        'title_template',
        'default_seo_description',
        'default_og_image',
        'twitter_handle',
        'robots_allow_all',
        'robots_disallow_paths',
        'footer_text',
        'footer_notice',
        'footer_catalog_links',
        'footer_quick_links',
        'contact_email',
        'amazon_store_url',
        'ga4_property_id',
        'ga4_measurement_id',
    ];

    protected function casts(): array
    {
        return [
            'header_nav_links' => 'array',
            'footer_catalog_links' => 'array',
            'footer_quick_links' => 'array',
            'robots_allow_all' => 'boolean',
        ];
    }
}
