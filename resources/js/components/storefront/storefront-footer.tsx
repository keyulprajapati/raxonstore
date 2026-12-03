import { Link } from '@inertiajs/react';
import { SocialIcon } from '@/components/brand/marketplace-icons';
import { RadiantLogo } from '@/components/brand/radiant-logo';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { NewsletterForm } from '@/components/storefront/newsletter-form';
import { DEFAULT_FOOTER_CATALOG_LINKS, DEFAULT_FOOTER_QUICK_LINKS } from '@/lib/seo';
import type { NavLinkItem } from '@/types';

interface StorefrontFooterProps {
    brandName: string;
    footerText: string;
    contactEmail: string;
    footerNotice?: string;
    catalogLinks?: NavLinkItem[];
    quickLinks?: NavLinkItem[];
    amazonStoreUrl?: string;
    flipkartStoreUrl?: string;
}

function isExternal(href: string): boolean {
    return /^https?:\/\//i.test(href);
}

function FooterLinkColumn({ heading, links }: { heading: string; links: NavLinkItem[] }) {
    return (
        <nav aria-label={heading}>
            <h2 className="text-sm font-semibold tracking-wide text-white">{heading}</h2>
            {links.length > 0 ? (
                <ul className="mt-2">
                    {links.map((link, idx) => (
                        <li key={`${link.href}-${idx}`}>
                            {isExternal(link.href) || link.href.startsWith('mailto:') || link.href.startsWith('tel:') ? (
                                <a
                                    href={link.href}
                                    target={isExternal(link.href) ? '_blank' : undefined}
                                    rel={isExternal(link.href) ? 'noopener noreferrer' : undefined}
                                    className="text-cream/85 inline-flex min-h-11 min-w-11 items-center text-sm hover:text-white hover:underline"
                                >
                                    {link.label}
                                    {isExternal(link.href) ? <span className="sr-only"> (opens in a new tab)</span> : null}
                                </a>
                            ) : (
                                <Link
                                    href={link.href || '/'}
                                    className="text-cream/85 inline-flex min-h-11 min-w-11 items-center text-sm hover:text-white hover:underline"
                                >
                                    {link.label}
                                </Link>
                            )}
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-cream/70 mt-2 text-xs">No links configured</p>
            )}
        </nav>
    );
}

export function StorefrontFooter({
    brandName,
    footerText,
    contactEmail,
    footerNotice = 'Direct marketplace redirect storefront — purchases complete on Amazon & Flipkart.',
    catalogLinks = DEFAULT_FOOTER_CATALOG_LINKS,
    quickLinks = DEFAULT_FOOTER_QUICK_LINKS,
}: StorefrontFooterProps) {
    const helpLinks: NavLinkItem[] = [
        { label: 'FAQ', href: '/#faq' },
        { label: 'Shipping & Returns', href: '/#faq' },
        { label: 'About Us', href: '/about' },
        ...(contactEmail ? [{ label: contactEmail, href: `mailto:${contactEmail}` }] : []),
    ];

    return (
        <footer className="on-dark bg-forest text-cream mt-auto">
            <div className="container-lf py-8 md:py-8">
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)_1.4fr]">
                    <AnimateOnScroll delayMs={0}>
                        <Link href="/" className="inline-block" aria-label={`${brandName}, home`}>
                            <RadiantLogo brandName={brandName} size="md" variant="on-dark" />
                        </Link>
                        {footerText ? <p className="text-cream/85 mt-3 max-w-xs text-sm">{footerText}</p> : null}
                        <ul className="mt-4 flex gap-2">
                            <li>
                                <a
                                    href={`mailto:${contactEmail}`}
                                    aria-label={`Email ${brandName}`}
                                    className="border-cream/40 hover:bg-cream hover:text-forest grid size-11 place-items-center rounded-full border text-xs font-semibold"
                                >
                                    <span aria-hidden="true">@</span>
                                </a>
                            </li>
                            <li>
                                <a
                                    href="https://www.instagram.com/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="border-cream/40 hover:bg-cream hover:text-forest grid size-11 place-items-center rounded-full border"
                                >
                                    <SocialIcon platform="instagram" />
                                    <span className="sr-only">{brandName} on Instagram (opens in a new tab)</span>
                                </a>
                            </li>
                        </ul>
                    </AnimateOnScroll>

                    <AnimateOnScroll delayMs={60}>
                        <FooterLinkColumn heading="Shop" links={catalogLinks} />
                    </AnimateOnScroll>
                    <AnimateOnScroll delayMs={120}>
                        <FooterLinkColumn heading="Quick Links" links={quickLinks} />
                    </AnimateOnScroll>
                    <AnimateOnScroll delayMs={180}>
                        <FooterLinkColumn heading="Help" links={helpLinks} />
                    </AnimateOnScroll>

                    <AnimateOnScroll delayMs={240}>
                        <h2 className="text-sm font-semibold tracking-wide text-white">Stay Connected</h2>
                        <p className="text-cream/85 mt-2 text-sm">
                            Get updates on new space-saving launches, workspace tips, and marketplace offers.
                        </p>
                        <NewsletterForm />
                    </AnimateOnScroll>
                </div>

                <AnimateOnScroll delayMs={150} className="border-cream/15 text-cream/75 mt-6 border-t pt-4 text-xs">
                    {footerNotice ? (
                        <p id="disclosure" className="max-w-4xl">
                            <strong className="text-cream">Disclosure.</strong> {footerNotice}
                        </p>
                    ) : null}
                    <p className="mt-2">
                        © {new Date().getFullYear()} {brandName}. All rights reserved.
                    </p>
                </AnimateOnScroll>
            </div>
        </footer>
    );
}
