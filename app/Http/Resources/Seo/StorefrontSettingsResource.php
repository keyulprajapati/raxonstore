<?php

declare(strict_types=1);

namespace App\Http\Resources\Seo;

use App\Models\SiteSetting;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin SiteSetting
 */
final class StorefrontSettingsResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'brandName' => $this->brand_name,
            'headerCtaLabel' => $this->header_cta_label,
            'headerCtaHref' => $this->header_cta_href,
            'headerNavLinks' => $this->header_nav_links ?? [],
            'footerText' => $this->footer_text,
            'footerNotice' => $this->footer_notice,
            'footerCatalogLinks' => $this->footer_catalog_links ?? [],
            'footerQuickLinks' => $this->footer_quick_links ?? [],
            'contactEmail' => $this->contact_email,
            'siteUrl' => $this->site_url,
        ];
    }
}
