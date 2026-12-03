import { usePage } from '@inertiajs/react';
import { ScrollToTop } from '@/components/storefront/scroll-to-top';
import { StorefrontFooter } from '@/components/storefront/storefront-footer';
import { StorefrontHeader } from '@/components/storefront/storefront-header';
import { DEFAULT_FOOTER_CATALOG_LINKS, DEFAULT_FOOTER_QUICK_LINKS, DEFAULT_HEADER_NAV_LINKS, parseNavLinks } from '@/lib/seo';
import type { SharedData } from '@/types';

export function StorefrontLayout({ children }: { children: React.ReactNode }) {
    const { storefront } = usePage<SharedData>().props;

    const brandName = storefront?.brandName || 'Radiant';
    const headerLinks = parseNavLinks(storefront?.headerNavLinks, DEFAULT_HEADER_NAV_LINKS);
    const footerCatalogLinks = parseNavLinks(storefront?.footerCatalogLinks, DEFAULT_FOOTER_CATALOG_LINKS);
    const footerQuickLinks = parseNavLinks(storefront?.footerQuickLinks, DEFAULT_FOOTER_QUICK_LINKS);

    return (
        <div className="flex min-h-screen flex-col bg-cream text-charcoal">
            <StorefrontHeader
                brandName={brandName}
                ctaLabel={storefront?.headerCtaLabel || 'Explore Catalog'}
                ctaHref={storefront?.headerCtaHref || '/products'}
                navLinks={headerLinks}
                categories={storefront?.categories || []}
                products={storefront?.products || []}
            />
            <main id="main" tabIndex={-1} className="flex-1 bg-cream outline-none">
                {children}
            </main>
            <StorefrontFooter
                brandName={brandName}
                footerText={storefront?.footerText || 'Radiant Home & Workspace Essentials.'}
                contactEmail={storefront?.contactEmail || 'support@radiant.in'}
                footerNotice={storefront?.footerNotice}
                catalogLinks={footerCatalogLinks}
                quickLinks={footerQuickLinks}
            />
            <ScrollToTop />
        </div>
    );
}
