import type { NavLinkItem } from '@/types';

export const DEFAULT_HEADER_NAV_LINKS: NavLinkItem[] = [
    { label: 'Home', href: '/' },
    { label: 'Products', href: '/products' },
    { label: 'About', href: '/about' },
];

export const DEFAULT_FOOTER_CATALOG_LINKS: NavLinkItem[] = [
    { label: 'Home', href: '/' },
    { label: 'All Products', href: '/products' },
    { label: 'About Radiant', href: '/about' },
];

export const DEFAULT_FOOTER_QUICK_LINKS: NavLinkItem[] = [
    { label: 'Browse Collection', href: '/products' },
    { label: 'Contact Support', href: 'mailto:support@radiant.in' },
];

export function parseNavLinks(
    raw: string | Array<{ label?: string; href?: string }> | null | undefined,
    fallback: NavLinkItem[],
): NavLinkItem[] {
    if (Array.isArray(raw)) {
        return raw
            .filter(
                (item): item is { label: string; href: string } =>
                    Boolean(item && typeof item.label === 'string' && typeof item.href === 'string' && item.label.trim() && item.href.trim()),
            )
            .map((item) => ({ label: item.label.trim(), href: item.href.trim() }));
    }
    if (!raw || typeof raw !== 'string') return fallback;
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return fallback;
        return parsed
            .filter(
                (item): item is { label: string; href: string } =>
                    Boolean(item && typeof item.label === 'string' && typeof item.href === 'string' && item.label.trim() && item.href.trim()),
            )
            .map((item) => ({ label: item.label.trim(), href: item.href.trim() }));
    } catch {
        return fallback;
    }
}
