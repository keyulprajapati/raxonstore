import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, ChevronDown, LayoutGrid, Menu, Package, X } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { RadiantLogo } from '@/components/brand/radiant-logo';
import { AnnouncementBar } from '@/components/storefront/announcement-bar';
import { optimizeImageUrl } from '@/lib/images';
import { DEFAULT_HEADER_NAV_LINKS } from '@/lib/seo';
import type { NavCategoryItem, NavLinkItem, NavProductItem, SharedData } from '@/types';

type DropdownKey = 'products' | 'categories';

interface StorefrontHeaderProps {
    brandName: string;
    ctaLabel?: string;
    ctaHref?: string;
    navLinks?: NavLinkItem[];
    categories?: NavCategoryItem[];
    products?: NavProductItem[];
    showAnnouncement?: boolean;
}

interface MegaMenuCardItem {
    id: string;
    href: string;
    title: string;
    subtitle: string;
    imageUrl: string;
    badge?: string;
}

interface DesktopMegaDropdownProps {
    label: string;
    href?: string;
    title: string;
    subtitle: string;
    viewAllHref?: string;
    icon: LucideIcon;
    items: MegaMenuCardItem[];
    isOpen: boolean;
    isActive: boolean;
    align?: 'center' | 'right';
    dropdownRef: React.RefObject<HTMLLIElement | null>;
    onMouseEnter: () => void;
    onMouseLeave: () => void;
    onToggle: () => void;
    onCloseAll: () => void;
}

interface MobileNavAccordionProps {
    label: string;
    icon: LucideIcon;
    count: number;
    isOpen: boolean;
    viewAllHref?: string;
    viewAllLabel?: string;
    items: { id: string; href: string; name: string; meta?: string }[];
    onToggle: () => void;
    onCloseAll: () => void;
}

function isNavActive(currentUrl: string, href: string, items: NavLinkItem[]): boolean {
    const [curPathAndQuery] = currentUrl.split('#');
    const [curPath, curSearch = ''] = curPathAndQuery.split('?');

    const [pathAndQuery] = href.split('#');
    const [path, query] = pathAndQuery.split('?');
    if (!path) return false;

    const pathMatches = path === '/' ? curPath === '/' : curPath === path || curPath.startsWith(`${path}/`);
    if (!pathMatches) return false;

    if (query) {
        const have = new URLSearchParams(curSearch);
        return [...new URLSearchParams(query)].every(([k, v]) => have.get(k) === v);
    }

    // Plain /products yields when ?category= is active so Categories highlights instead
    if (path === '/products' && new URLSearchParams(curSearch).has('category')) {
        return false;
    }

    return !items.some((o) => o.href !== href && o.href.includes('?') && isNavActive(currentUrl, o.href, items));
}

function HeaderLink({
    item,
    className,
    ariaCurrent,
    onClick,
}: {
    item: NavLinkItem;
    className: string;
    ariaCurrent?: 'page';
    onClick?: () => void;
}) {
    if (item.href.startsWith('/')) {
        return (
            <Link href={item.href} aria-current={ariaCurrent} onClick={onClick} className={className}>
                {item.label}
            </Link>
        );
    }
    const external = item.href.startsWith('http');
    return (
        <a
            href={item.href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            onClick={onClick}
            className={className}
        >
            {item.label}
        </a>
    );
}

function DesktopMegaDropdown({
    label,
    href = '/products',
    title,
    subtitle,
    viewAllHref = '/products',
    icon: Icon,
    items,
    isOpen,
    isActive,
    align = 'right',
    dropdownRef,
    onMouseEnter,
    onMouseLeave,
    onToggle,
    onCloseAll,
}: DesktopMegaDropdownProps) {
    const panelId = useId();
    const alignClass = align === 'center' ? 'lg:left-1/2 lg:-translate-x-1/2 lg:right-auto right-0' : 'right-0';

    return (
        <li ref={dropdownRef} className="relative" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
            <div className="flex items-center rounded-lg transition-colors hover:bg-accent/50">
                <Link
                    href={href}
                    onClick={onCloseAll}
                    className={`text-charcoal hover:text-forest flex min-h-11 items-center gap-1.5 py-1 pl-2.5 pr-1 text-sm font-medium whitespace-nowrap transition-colors ${
                        isActive || isOpen ? 'text-forest decoration-leaf underline decoration-2 underline-offset-8' : ''
                    }`}
                >
                    <Icon aria-hidden="true" className="text-leaf-ink size-4" />
                    <span>{label}</span>
                </Link>
                <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    aria-label={`Toggle ${label} menu`}
                    onClick={onToggle}
                    className={`text-charcoal hover:text-forest flex min-h-11 items-center pr-2 pl-0.5 transition-colors ${
                        isActive || isOpen ? 'text-forest' : ''
                    }`}
                >
                    <ChevronDown aria-hidden="true" className={`size-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
            </div>

            {isOpen ? (
                <div
                    id={panelId}
                    className={`border-line bg-white/95 absolute top-full z-50 mt-2 w-[min(92vw,44rem)] overflow-hidden rounded-2xl border p-4 shadow-[var(--shadow-lift)] backdrop-blur-xl animate-radiant-enter ${alignClass}`}
                >
                    <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                        <div>
                            <p className="font-display text-forest text-lg font-bold">{title}</p>
                            <p className="text-muted text-xs">{subtitle}</p>
                        </div>
                        <Link
                            href={viewAllHref}
                            onClick={onCloseAll}
                            className="text-forest hover:text-leaf-ink inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide"
                        >
                            View All
                            <ArrowRight className="size-3.5" />
                        </Link>
                    </div>

                    <ul className="grid max-h-[60vh] grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-3">
                        {items.map((item) => (
                            <li key={item.id}>
                                <Link
                                    href={item.href}
                                    onClick={onCloseAll}
                                    className="group flex items-center gap-2.5 rounded-xl border border-transparent bg-card-soft/75 p-2 transition-all hover:border-forest/25 hover:bg-accent/60"
                                >
                                    <span className="card-media relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg border border-line">
                                        {item.imageUrl ? (
                                            <img
                                                src={optimizeImageUrl(item.imageUrl, 120)}
                                                alt=""
                                                loading="lazy"
                                                decoding="async"
                                                className="h-full w-full object-contain p-1 mix-blend-multiply transition-transform group-hover:scale-105"
                                            />
                                        ) : (
                                            <Icon className="text-forest/50 size-4" />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="text-charcoal group-hover:text-forest block truncate text-xs font-semibold">
                                            {item.title}
                                        </span>
                                        <span className="text-muted flex items-center gap-1.5 text-[11px]">
                                            <span className="truncate">{item.subtitle}</span>
                                            {item.badge ? (
                                                <span className="bg-accent text-forest shrink-0 rounded-full px-1.5 py-px text-[9px] font-semibold">
                                                    {item.badge}
                                                </span>
                                            ) : null}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </li>
    );
}

function MobileNavAccordion({
    label,
    icon: Icon,
    count,
    isOpen,
    viewAllHref,
    viewAllLabel,
    items,
    onToggle,
    onCloseAll,
}: MobileNavAccordionProps) {
    return (
        <li>
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={onToggle}
                className="text-forest hover:bg-cream-deep flex min-h-14 w-full items-center justify-between px-4 font-medium"
            >
                <span className="flex items-center gap-2">
                    <Icon className="text-leaf-ink size-4" />
                    {label} ({count})
                </span>
                <ChevronDown className={`size-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            {isOpen ? (
                <div className="bg-cream-deep/70 border-t border-line px-4 py-3">
                    {viewAllHref && viewAllLabel ? (
                        <Link
                            href={viewAllHref}
                            onClick={onCloseAll}
                            className="text-forest mb-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide hover:underline"
                        >
                            {viewAllLabel}
                            <ArrowRight className="size-3.5" />
                        </Link>
                    ) : null}
                    <ul className="grid max-h-[45vh] grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
                        {items.map((item) => (
                            <li key={item.id}>
                                <Link
                                    href={item.href}
                                    onClick={onCloseAll}
                                    className="flex items-center justify-between rounded-xl border border-line bg-white px-3 py-2 text-sm font-medium text-charcoal hover:border-forest hover:text-forest"
                                >
                                    <span className="truncate">{item.name}</span>
                                    {item.meta ? (
                                        <span className="ml-2 shrink-0 rounded-full bg-accent px-2 py-0.5 text-[11px] font-semibold tabular-nums text-forest">
                                            {item.meta}
                                        </span>
                                    ) : null}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ) : null}
        </li>
    );
}

export function StorefrontHeader({
    brandName,
    navLinks = DEFAULT_HEADER_NAV_LINKS,
    categories,
    products,
    showAnnouncement = true,
}: StorefrontHeaderProps) {
    const page = usePage<SharedData>();
    const currentUrl = page.url || '/';
    const resolvedCategories = useMemo(() => categories ?? page.props.storefront?.categories ?? [], [categories, page.props.storefront?.categories]);
    const resolvedProducts = useMemo(() => products ?? page.props.storefront?.products ?? [], [products, page.props.storefront?.products]);

    const [mobileOpen, setMobileOpen] = useState(false);
    const [mobileProdsOpen, setMobileProdsOpen] = useState(false);
    const [mobileCatsOpen, setMobileCatsOpen] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<DropdownKey | null>(null);

    const menuId = useId();
    const toggleRef = useRef<HTMLButtonElement>(null);
    const mobileRef = useRef<HTMLDivElement>(null);
    const prodDropdownRef = useRef<HTMLLIElement>(null);
    const catDropdownRef = useRef<HTMLLIElement>(null);
    const closeTimerRef = useRef<number | null>(null);

    const isCategoryRouteActive = currentUrl.includes('category=');
    const isProductsRouteActive = isNavActive(currentUrl, '/products', navLinks);
    const hasProductsNavLink = navLinks.some((item) => item.href === '/products');

    const productCards = useMemo<MegaMenuCardItem[]>(
        () =>
            resolvedProducts.map((product) => ({
                id: product.id,
                href: `/products/${product.slug}`,
                title: product.name,
                subtitle: product.categoryName || 'Radiant',
                imageUrl: product.thumbnailUrl,
                badge: product.isFeatured ? 'Featured' : undefined,
            })),
        [resolvedProducts],
    );

    const categoryCards = useMemo<MegaMenuCardItem[]>(
        () =>
            resolvedCategories.map((cat) => ({
                id: cat.id,
                href: `/products?category=${cat.slug}`,
                title: cat.name,
                subtitle: `${cat.count} ${cat.count === 1 ? 'item' : 'items'}`,
                imageUrl: cat.imageUrl,
            })),
        [resolvedCategories],
    );

    useEffect(() => {
        if (!mobileOpen && activeDropdown === null) return;

        function onKey(e: KeyboardEvent) {
            if (e.key !== 'Escape') return;
            if (activeDropdown !== null) setActiveDropdown(null);
            if (mobileOpen) {
                const focused = document.activeElement;
                setMobileOpen(false);
                if (!focused || focused === document.body || mobileRef.current?.contains(focused)) {
                    toggleRef.current?.focus();
                }
            }
        }

        function onPointerDown(e: MouseEvent) {
            if (activeDropdown === null) return;
            const target = e.target as Node;
            const insideProducts = prodDropdownRef.current?.contains(target) ?? false;
            const insideCategories = catDropdownRef.current?.contains(target) ?? false;
            if (!insideProducts && !insideCategories) {
                setActiveDropdown(null);
            }
        }

        document.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onPointerDown);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onPointerDown);
        };
    }, [mobileOpen, activeDropdown]);

    const closeAll = () => {
        setMobileOpen(false);
        setActiveDropdown(null);
    };

    const openDropdown = (key: DropdownKey) => {
        if (closeTimerRef.current) {
            window.clearTimeout(closeTimerRef.current);
            closeTimerRef.current = null;
        }
        setActiveDropdown(key);
    };

    const scheduleCloseDropdown = () => {
        if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = window.setTimeout(() => setActiveDropdown(null), 140);
    };

    const renderProductsDesktopDropdown = (label = 'Products') => (
        <DesktopMegaDropdown
            key="nav-products-dropdown"
            label={label}
            href="/products"
            title="Browse Products"
            subtitle={`Featured & popular essentials across ${resolvedCategories.length} categories`}
            viewAllHref="/products"
            icon={Package}
            items={productCards}
            isOpen={activeDropdown === 'products'}
            isActive={isProductsRouteActive}
            align="right"
            dropdownRef={prodDropdownRef}
            onMouseEnter={() => openDropdown('products')}
            onMouseLeave={scheduleCloseDropdown}
            onToggle={() => setActiveDropdown((prev) => (prev === 'products' ? null : 'products'))}
            onCloseAll={closeAll}
        />
    );

    const renderProductsMobileAccordion = (label = 'Products') => (
        <MobileNavAccordion
            key="mobile-products-accordion"
            label={label}
            icon={Package}
            count={resolvedProducts.length}
            isOpen={mobileProdsOpen}
            viewAllHref="/products"
            viewAllLabel="View All Products"
            items={resolvedProducts.map((p) => ({
                id: p.id,
                href: `/products/${p.slug}`,
                name: p.name,
                meta: p.categoryName || undefined,
            }))}
            onToggle={() => setMobileProdsOpen((v) => !v)}
            onCloseAll={closeAll}
        />
    );

    return (
        <>
            <a
                href="#main"
                className="bg-forest absolute top-[-100px] left-4 z-[200] min-h-11 rounded-xl px-4 py-2.5 font-semibold text-white focus:top-2"
            >
                Skip to content
            </a>

            {showAnnouncement ? <AnnouncementBar /> : null}

            <header className="border-line bg-cream/90 supports-[backdrop-filter]:bg-cream/80 sticky top-0 z-40 border-b shadow-[0_1px_12px_rgb(31_61_43/0.04)] backdrop-blur-md">
                <div className="container-lf relative flex min-h-[var(--header-h)] items-center justify-between gap-4">
                    <Link href="/" className="-ml-1 block shrink-0 p-1" aria-label={`${brandName}, home`} onClick={closeAll}>
                        <RadiantLogo brandName={brandName} size="md" />
                    </Link>

                    <div className="flex shrink-0 items-center justify-end gap-2">
                        <nav aria-label="Primary" className="hidden lg:flex">
                            <ul className="flex items-center justify-end gap-1 xl:gap-3">
                                {navLinks.map((item, i) => {
                                    if (item.href === '/products' && resolvedProducts.length > 0) {
                                        return renderProductsDesktopDropdown(item.label);
                                    }

                                    const active = isNavActive(currentUrl, item.href, navLinks);
                                    return (
                                        <li key={`${item.href}-${i}`}>
                                            <HeaderLink
                                                item={item}
                                                ariaCurrent={active ? 'page' : undefined}
                                                onClick={closeAll}
                                                className={`text-charcoal hover:text-forest flex min-h-11 items-center rounded-lg px-2.5 text-sm font-medium whitespace-nowrap transition-colors hover:bg-accent/50 ${
                                                    active ? 'text-forest decoration-leaf underline decoration-2 underline-offset-8' : ''
                                                }`}
                                            />
                                        </li>
                                    );
                                })}

                                {!hasProductsNavLink && resolvedProducts.length > 0 ? renderProductsDesktopDropdown() : null}

                                {resolvedCategories.length > 0 ? (
                                    <DesktopMegaDropdown
                                        label="Categories"
                                        title="Shop by Category"
                                        subtitle={`${resolvedCategories.length} curated collections across home & workspace`}
                                        viewAllHref="/products"
                                        icon={LayoutGrid}
                                        items={categoryCards}
                                        isOpen={activeDropdown === 'categories'}
                                        isActive={isCategoryRouteActive}
                                        align="right"
                                        dropdownRef={catDropdownRef}
                                        onMouseEnter={() => openDropdown('categories')}
                                        onMouseLeave={scheduleCloseDropdown}
                                        onToggle={() => setActiveDropdown((prev) => (prev === 'categories' ? null : 'categories'))}
                                        onCloseAll={closeAll}
                                    />
                                ) : null}
                            </ul>
                        </nav>

                        <div
                            ref={mobileRef}
                            className="contents"
                            onBlur={(e) => {
                                if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) {
                                    setMobileOpen(false);
                                }
                            }}
                        >
                            <button
                                ref={toggleRef}
                                type="button"
                                className="border-line text-forest grid size-9 place-items-center rounded-lg border bg-white lg:hidden"
                                aria-expanded={mobileOpen}
                                aria-controls={`${menuId}-mobile`}
                                aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
                                onClick={() => setMobileOpen((v) => !v)}
                            >
                                {mobileOpen ? <X aria-hidden="true" className="size-5" /> : <Menu aria-hidden="true" className="size-5" />}
                            </button>

                            <nav
                                id={`${menuId}-mobile`}
                                aria-label="Mobile"
                                hidden={!mobileOpen}
                                className="border-line bg-cream/95 absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-var(--header-h))] overflow-y-auto border-b shadow-[var(--shadow-lift)] backdrop-blur-md lg:hidden"
                            >
                                <ul className="divide-line divide-y">
                                    {navLinks.map((item, i) => {
                                        if (item.href === '/products' && resolvedProducts.length > 0) {
                                            return renderProductsMobileAccordion(item.label);
                                        }

                                        return (
                                            <li key={`${item.href}-${i}`}>
                                                <HeaderLink
                                                    item={item}
                                                    onClick={closeAll}
                                                    className="text-forest hover:bg-cream-deep flex min-h-14 items-center px-4 font-medium"
                                                />
                                            </li>
                                        );
                                    })}

                                    {!hasProductsNavLink && resolvedProducts.length > 0 ? renderProductsMobileAccordion() : null}

                                    {resolvedCategories.length > 0 ? (
                                        <MobileNavAccordion
                                            label="Categories"
                                            icon={LayoutGrid}
                                            count={resolvedCategories.length}
                                            isOpen={mobileCatsOpen}
                                            viewAllHref="/products"
                                            viewAllLabel="View All Categories"
                                            items={resolvedCategories.map((cat) => ({
                                                id: cat.id,
                                                href: `/products?category=${cat.slug}`,
                                                name: cat.name,
                                                meta: String(cat.count),
                                            }))}
                                            onToggle={() => setMobileCatsOpen((v) => !v)}
                                            onCloseAll={closeAll}
                                        />
                                    ) : null}
                                </ul>
                            </nav>
                        </div>
                    </div>
                </div>
            </header>
        </>
    );
}
