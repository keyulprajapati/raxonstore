<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\DTOs\Seo\NavLinkData;
use App\DTOs\Seo\SiteSettingsData;
use App\Http\Requests\Concerns\HasRadiantValidationRules;
use App\Services\SeoService;
use Illuminate\Foundation\Http\FormRequest;

final class SiteSettingsRequest extends FormRequest
{
    use HasRadiantValidationRules;

    public function authorize(): bool
    {
        $setting = app(SeoService::class)->getSiteSettings();

        return $this->user()?->can('update', $setting) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'brand_name' => ['required', 'string', 'min:2', 'max:80'],
            'tagline' => ['nullable', 'string', 'max:160'],
            'header_cta_label' => ['required', 'string', 'min:1', 'max:50'],
            'header_cta_href' => ['required', 'string', 'min:1', 'max:200'],
            'header_nav_links' => ['nullable', 'array', 'max:12'],
            'header_nav_links.*.label' => ['required', 'string', 'min:1', 'max:50'],
            'header_nav_links.*.href' => $this->navLinkHrefRules(),
            'hero_badge' => ['nullable', 'string', 'max:100'],
            'hero_title' => ['required', 'string', 'min:5', 'max:200'],
            'hero_subtitle' => ['nullable', 'string', 'max:500'],
            'hero_image_url' => $this->mediaOrUrlRules(true),
            'hero_primary_cta_label' => ['required', 'string', 'min:1', 'max:60'],
            'hero_primary_cta_href' => ['required', 'string', 'min:1', 'max:200'],
            'hero_secondary_cta_label' => ['nullable', 'string', 'max:60'],
            'hero_secondary_cta_href' => ['nullable', 'string', 'max:300'],
            'site_url' => ['required', 'string', 'regex:/^https?:\/\/.+/i'],
            'default_seo_title' => ['required', 'string', 'min:3', 'max:160'],
            'title_template' => ['required', 'string', 'min:2', 'max:60'],
            'default_seo_description' => ['required', 'string', 'min:10', 'max:320'],
            'default_og_image' => $this->mediaOrUrlRules(true),
            'twitter_handle' => ['nullable', 'string', 'max:40'],
            'robots_allow_all' => ['boolean'],
            'robots_disallow_paths' => ['nullable', 'string', 'max:2000'],
            'footer_text' => ['nullable', 'string', 'max:400'],
            'footer_notice' => ['nullable', 'string', 'max:240'],
            'footer_catalog_links' => ['nullable', 'array', 'max:12'],
            'footer_catalog_links.*.label' => ['required', 'string', 'min:1', 'max:50'],
            'footer_catalog_links.*.href' => $this->navLinkHrefRules(),
            'footer_quick_links' => ['nullable', 'array', 'max:12'],
            'footer_quick_links.*.label' => ['required', 'string', 'min:1', 'max:50'],
            'footer_quick_links.*.href' => $this->navLinkHrefRules(),
            'contact_email' => ['required', 'string', 'email'],
            'amazon_store_url' => $this->optionalHttpUrlRules(),
            'flipkart_store_url' => $this->optionalHttpUrlRules(),
        ];
    }

    public function toDto(): SiteSettingsData
    {
        /** @var array<string, mixed> $validated */
        $validated = $this->validated();

        $mapLinks = static fn (array $links): array => array_values(array_map(
            static fn (array $item): NavLinkData => new NavLinkData(
                label: (string) $item['label'],
                href: (string) $item['href'],
            ),
            $links,
        ));

        return new SiteSettingsData(
            brandName: (string) $validated['brand_name'],
            tagline: (string) ($validated['tagline'] ?? ''),
            headerCtaLabel: (string) $validated['header_cta_label'],
            headerCtaHref: (string) $validated['header_cta_href'],
            headerNavLinks: $mapLinks($validated['header_nav_links'] ?? []),
            heroBadge: (string) ($validated['hero_badge'] ?? ''),
            heroTitle: (string) $validated['hero_title'],
            heroSubtitle: (string) ($validated['hero_subtitle'] ?? ''),
            heroImageUrl: (string) $validated['hero_image_url'],
            heroPrimaryCtaLabel: (string) $validated['hero_primary_cta_label'],
            heroPrimaryCtaHref: (string) $validated['hero_primary_cta_href'],
            heroSecondaryCtaLabel: (string) ($validated['hero_secondary_cta_label'] ?? ''),
            heroSecondaryCtaHref: (string) ($validated['hero_secondary_cta_href'] ?? ''),
            siteUrl: (string) $validated['site_url'],
            defaultSeoTitle: (string) $validated['default_seo_title'],
            titleTemplate: (string) $validated['title_template'],
            defaultSeoDescription: (string) $validated['default_seo_description'],
            defaultOgImage: (string) $validated['default_og_image'],
            twitterHandle: (string) ($validated['twitter_handle'] ?? ''),
            robotsAllowAll: (bool) ($validated['robots_allow_all'] ?? true),
            robotsDisallowPaths: (string) ($validated['robots_disallow_paths'] ?? ''),
            footerText: (string) ($validated['footer_text'] ?? ''),
            footerNotice: (string) ($validated['footer_notice'] ?? ''),
            footerCatalogLinks: $mapLinks($validated['footer_catalog_links'] ?? []),
            footerQuickLinks: $mapLinks($validated['footer_quick_links'] ?? []),
            contactEmail: (string) $validated['contact_email'],
            amazonStoreUrl: (string) ($validated['amazon_store_url'] ?? ''),
            flipkartStoreUrl: (string) ($validated['flipkart_store_url'] ?? ''),
        );
    }
}
