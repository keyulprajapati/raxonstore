import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { HomeCategoryTile } from '@/components/storefront/category-tiles';
import { optimizeImageUrl } from '@/lib/images';

interface DeckSlideItem {
    id: string;
    label: string;
    tag: string;
    imageUrl: string;
    href: string;
    count: number;
}

const MAX_SLIDES = 12;
const PILL_COUNT = 6;

const FALLBACK_SLIDES: readonly DeckSlideItem[] = [
    {
        id: 'all-products',
        label: 'All Products',
        tag: 'Curated Home & Workspace Collection',
        imageUrl: '/images/hero-workspace.jpg',
        href: '/products',
        count: 0,
    },
];

export function HeroShowcaseGallery({
    productCount,
    categories = [],
}: {
    productCount: number;
    categories?: HomeCategoryTile[];
}) {
    const slides = useMemo<readonly DeckSlideItem[]>(() => {
        const activeWithProducts = categories
            .filter((cat) => cat.count > 0 && Boolean(cat.imageUrl))
            .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
            .slice(0, MAX_SLIDES);

        const source =
            activeWithProducts.length > 0
                ? activeWithProducts
                : categories.filter((cat) => cat.count > 0).slice(0, MAX_SLIDES);

        if (source.length === 0) {
            return FALLBACK_SLIDES;
        }

        return source.map((cat) => ({
            id: cat.id,
            label: cat.name,
            tag: cat.description?.trim() || `${cat.count} ${cat.count === 1 ? 'Product' : 'Products'} Available`,
            imageUrl: optimizeImageUrl(cat.imageUrl, 900) || '/images/hero-workspace.jpg',
            href: `/products?category=${cat.slug}`,
            count: cat.count,
        }));
    }, [categories]);

    const [activeIdx, setActiveIdx] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const pointerStartXRef = useRef<number | null>(null);
    const total = slides.length;
    const safeIdx = total > 0 ? activeIdx % total : 0;

    const goNext = useCallback(() => {
        setActiveIdx((prev) => (prev + 1) % total);
    }, [total]);

    const goPrev = useCallback(() => {
        setActiveIdx((prev) => (prev - 1 + total) % total);
    }, [total]);

    useEffect(() => {
        if (total <= 1 || isPaused || typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const timer = window.setInterval(goNext, 4000);
        return () => window.clearInterval(timer);
    }, [total, isPaused, goNext]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        pointerStartXRef.current = e.clientX;
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (pointerStartXRef.current === null || total <= 1) return;
        const deltaX = e.clientX - pointerStartXRef.current;
        pointerStartXRef.current = null;
        if (Math.abs(deltaX) < 40) return;
        if (deltaX < 0) {
            goNext();
        } else {
            goPrev();
        }
    };

    const prevItem = slides[(safeIdx - 1 + total) % total];
    const activeItem = slides[safeIdx];
    const nextItem = slides[(safeIdx + 1) % total];
    const showSideDeck = total > 1;
    const isCatalogFallback = activeItem.id === 'all-products';

    return (
        <div
            className="flex flex-col gap-4 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* Stacked Photo Deck Stage with Swipe + Left/Right Navigation */}
            <div
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                className="relative flex h-[360px] touch-pan-y items-center justify-center sm:h-[430px]"
            >
                {showSideDeck ? (
                    <>
                        {/* Back Left Card */}
                        <button
                            type="button"
                            onClick={goPrev}
                            aria-label={`Previous category: ${prevItem.label}`}
                            className="border-line card-media bg-white absolute top-7 left-1 h-[290px] w-[58%] -rotate-3 overflow-hidden rounded-[22px] border p-4 opacity-90 shadow-sm transition-all duration-300 hover:-translate-x-1 hover:opacity-100 sm:left-2 sm:h-[360px] sm:w-[62%]"
                        >
                            <img
                                src={prevItem.imageUrl}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-contain mix-blend-multiply"
                            />
                        </button>

                        {/* Back Right Card */}
                        <button
                            type="button"
                            onClick={goNext}
                            aria-label={`Next category: ${nextItem.label}`}
                            className="border-line card-media bg-white absolute top-9 right-1 h-[290px] w-[58%] rotate-3 overflow-hidden rounded-[22px] border p-4 opacity-85 shadow-sm transition-all duration-300 hover:translate-x-1 hover:opacity-100 sm:right-2 sm:h-[360px] sm:w-[62%]"
                        >
                            <img
                                src={nextItem.imageUrl}
                                alt=""
                                loading="lazy"
                                decoding="async"
                                className="h-full w-full object-contain mix-blend-multiply"
                            />
                        </button>
                    </>
                ) : null}

                {/* Front Featured Card */}
                <div className="card-media relative z-10 h-[335px] w-[76%] overflow-hidden rounded-[24px] border-2 border-white bg-white shadow-[var(--shadow-lift)] sm:h-[400px] sm:w-[72%]">
                    <Link
                        key={activeItem.id}
                        href={activeItem.href}
                        className="group relative block h-full w-full animate-radiant-enter"
                    >
                        <img
                            src={activeItem.imageUrl}
                            alt={activeItem.label}
                            fetchPriority="high"
                            decoding="async"
                            className={
                                isCatalogFallback
                                    ? 'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105'
                                    : 'h-full w-full object-contain p-6 pb-16 mix-blend-multiply transition-transform duration-500 group-hover:scale-105'
                            }
                        />
                        <span
                            aria-hidden="true"
                            className="from-charcoal/85 via-charcoal/20 absolute inset-0 bg-gradient-to-t to-transparent"
                        />

                        <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 text-white sm:inset-x-5 sm:bottom-5">
                            <div className="min-w-0">
                                <span className="text-white/85 block truncate text-[11px] font-medium tracking-wide">
                                    {activeItem.tag}
                                </span>
                                <h2 className="font-display mt-0.5 flex items-center gap-1.5 text-xl font-bold tracking-tight sm:text-2xl">
                                    <span className="truncate">{activeItem.label}</span>
                                    <ArrowUpRight className="size-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                </h2>
                            </div>

                            <span className="text-forest shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold tabular-nums shadow-xs">
                                {activeItem.count > 0
                                    ? `${activeItem.count} ${activeItem.count === 1 ? 'Product' : 'Products'}`
                                    : productCount > 0
                                      ? `${productCount} Curated`
                                      : 'Curated'}
                            </span>
                        </div>
                    </Link>
                </div>

                {showSideDeck ? (
                    <>
                        <button
                            type="button"
                            onClick={goPrev}
                            aria-label="Previous showcase slide"
                            className="border-line text-forest hover:bg-forest absolute left-0 z-20 grid size-9 place-items-center rounded-full border bg-white/95 shadow-md backdrop-blur-xs transition-colors hover:text-white sm:left-2 sm:size-10"
                        >
                            <ChevronLeft className="size-5" aria-hidden="true" />
                        </button>

                        <button
                            type="button"
                            onClick={goNext}
                            aria-label="Next showcase slide"
                            className="border-line text-forest hover:bg-forest absolute right-0 z-20 grid size-9 place-items-center rounded-full border bg-white/95 shadow-md backdrop-blur-xs transition-colors hover:text-white sm:right-2 sm:size-10"
                        >
                            <ChevronRight className="size-5" aria-hidden="true" />
                        </button>
                    </>
                ) : null}
            </div>

            {slides.length > 1 ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {slides.slice(0, PILL_COUNT).map((slide, idx) => {
                        const active = idx === safeIdx;
                        return (
                            <button
                                key={slide.id}
                                type="button"
                                onClick={() => setActiveIdx(idx)}
                                aria-pressed={active}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                                    active
                                        ? 'bg-forest text-white shadow-xs'
                                        : 'border-line text-charcoal hover:border-forest/40 hover:bg-accent/60 hover:text-forest border bg-white'
                                }`}
                            >
                                {slide.label}
                            </button>
                        );
                    })}
                </div>
            ) : null}
        </div>
    );
}
