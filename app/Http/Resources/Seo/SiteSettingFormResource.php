<?php

declare(strict_types=1);

namespace App\Http\Resources\Seo;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SiteSetting
 */
final class SiteSettingFormResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'brand_name' => $this->brand_name,
            'tagline' => $this->tagline,
            'header_cta_label' => $this->header_cta_label,
            'header_cta_href' => $this->header_cta_href,
            'header_nav_links' => $this->header_nav_links ?: [
                ['label' => 'Home', 'href' => '/'],
                ['label' => 'Products', 'href' => '/products'],
                ['label' => 'About', 'href' => '/about'],
            ],
            'hero_badge' => $this->hero_badge,
            'hero_title' => $this->hero_title,
            'hero_subtitle' => $this->hero_subtitle,
            'hero_image_url' => $this->hero_image_url,
            'hero_primary_cta_label' => $this->hero_primary_cta_label,
            'hero_primary_cta_href' => $this->hero_primary_cta_href,
            'hero_secondary_cta_label' => $this->hero_secondary_cta_label,
            'hero_secondary_cta_href' => $this->hero_secondary_cta_href,
            'site_url' => $this->site_url,
            'default_seo_title' => $this->default_seo_title,
            'title_template' => $this->title_template,
            'default_seo_description' => $this->default_seo_description,
            'default_og_image' => $this->default_og_image,
            'twitter_handle' => $this->twitter_handle ?? '',
            'robots_allow_all' => (bool) $this->robots_allow_all,
            'robots_disallow_paths' => $this->robots_disallow_paths,
            'footer_text' => $this->footer_text,
            'footer_notice' => $this->footer_notice,
            'footer_catalog_links' => $this->footer_catalog_links ?: [
                ['label' => 'Home', 'href' => '/'],
                ['label' => 'All Products', 'href' => '/products'],
                ['label' => 'About Radiant', 'href' => '/about'],
            ],
            'footer_quick_links' => $this->footer_quick_links ?: [
                ['label' => 'Browse Collection', 'href' => '/products'],
                ['label' => 'Contact Support', 'href' => 'mailto:support@radiant.in'],
            ],
            'contact_email' => $this->contact_email,
            'amazon_store_url' => $this->amazon_store_url ?? '',
            'flipkart_store_url' => $this->flipkart_store_url ?? '',
        ];
    }
}
