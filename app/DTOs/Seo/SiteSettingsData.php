<?php

declare(strict_types=1);

namespace App\DTOs\Seo;

final readonly class SiteSettingsData
{
    /**
     * @param  list<NavLinkData>  $headerNavLinks
     * @param  list<NavLinkData>  $footerCatalogLinks
     * @param  list<NavLinkData>  $footerQuickLinks
     */
    public function __construct(
        public string $brandName,
        public string $tagline,
        public string $headerCtaLabel,
        public string $headerCtaHref,
        public array $headerNavLinks,
        public string $heroBadge,
        public string $heroTitle,
        public string $heroSubtitle,
        public string $heroImageUrl,
        public string $heroPrimaryCtaLabel,
        public string $heroPrimaryCtaHref,
        public string $heroSecondaryCtaLabel,
        public string $heroSecondaryCtaHref,
        public string $siteUrl,
        public string $defaultSeoTitle,
        public string $titleTemplate,
        public string $defaultSeoDescription,
        public string $defaultOgImage,
        public string $twitterHandle,
        public bool $robotsAllowAll,
        public string $robotsDisallowPaths,
        public string $footerText,
        public string $footerNotice,
        public array $footerCatalogLinks,
        public array $footerQuickLinks,
        public string $contactEmail,
        public string $amazonStoreUrl,
        public string $flipkartStoreUrl,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function toPersistenceArray(): array
    {
        $mapLinks = static fn (array $links): array => array_map(
            static fn (NavLinkData $link): array => ['label' => $link->label, 'href' => $link->href],
            $links,
        );

        return [
            'brand_name' => $this->brandName,
            'tagline' => $this->tagline,
            'header_cta_label' => $this->headerCtaLabel,
            'header_cta_href' => $this->headerCtaHref,
            'header_nav_links' => $mapLinks($this->headerNavLinks),
            'hero_badge' => $this->heroBadge,
            'hero_title' => $this->heroTitle,
            'hero_subtitle' => $this->heroSubtitle,
            'hero_image_url' => $this->heroImageUrl,
            'hero_primary_cta_label' => $this->heroPrimaryCtaLabel,
            'hero_primary_cta_href' => $this->heroPrimaryCtaHref,
            'hero_secondary_cta_label' => $this->heroSecondaryCtaLabel,
            'hero_secondary_cta_href' => $this->heroSecondaryCtaHref,
            'site_url' => $this->siteUrl,
            'default_seo_title' => $this->defaultSeoTitle,
            'title_template' => $this->titleTemplate,
            'default_seo_description' => $this->defaultSeoDescription,
            'default_og_image' => $this->defaultOgImage,
            'twitter_handle' => $this->twitterHandle,
            'robots_allow_all' => $this->robotsAllowAll,
            'robots_disallow_paths' => $this->robotsDisallowPaths,
            'footer_text' => $this->footerText,
            'footer_notice' => $this->footerNotice,
            'footer_catalog_links' => $mapLinks($this->footerCatalogLinks),
            'footer_quick_links' => $mapLinks($this->footerQuickLinks),
            'contact_email' => $this->contactEmail,
            'amazon_store_url' => $this->amazonStoreUrl,
            'flipkart_store_url' => $this->flipkartStoreUrl,
        ];
    }
}
