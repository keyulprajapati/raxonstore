import { Link } from '@inertiajs/react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface DeckSlideItem {
    id: string;
    label: string;
    tag: string;
    imageUrl: string;
    href: string;
}

const DECK_SLIDES: readonly DeckSlideItem[] = [
    {
        id: 'study-table',
        label: 'Study Tables',
        tag: 'Ergonomic · Oak & Steel',
        imageUrl: '/images/hero-showcase/01-study-table.jpg',
        href: '/products?category=school-stationery',
    },
    {
        id: 'storage-rack',
        label: 'Storage Racks',
        tag: 'Modular · 4-Layer Space Saver',
        imageUrl: '/images/hero-showcase/02-storage-rack.jpg',
        href: '/products?category=multipurpose-rack',
    },
    {
        id: 'dish-rack',
        label: 'Dish Racks',
        tag: 'Rust-Proof · Countertop Drain',
        imageUrl: '/images/hero-showcase/03-dish-rack.jpg',
        href: '/products?category=dish-racks',
    },
    {
        id: 'bed-table',
        label: 'Bed Tables',
        tag: 'Foldable · Work From Anywhere',
        imageUrl: '/images/hero-showcase/09-bed-table.jpg',
        href: '/products?category=new-items',
    },
    {
        id: 'magic-mop',
        label: 'Magic Mops',
        tag: '360° Spin · Microfiber Clean',
        imageUrl: '/images/hero-showcase/04-magic-mop.jpg',
        href: '/products?category=magic-mop',
    },
    {
        id: 'kitchen-tools',
        label: 'Kitchen Tools',
        tag: 'Countertop · Daily Utility',
        imageUrl: '/images/hero-showcase/07-kitchen-tools.jpg',
        href: '/products?category=kitchen-tools',
    },
    {
        id: 'water-bottle',
        label: 'Water Bottles',
        tag: 'Insulated · Stainless Steel',
        imageUrl: '/images/hero-showcase/05-water-bottle.jpg',
        href: '/products?category=water-bottle',
    },
    {
        id: 'wall-hooks',
        label: 'Wall Hooks',
        tag: 'Drill-Free · Heavy Duty',
        imageUrl: '/images/hero-showcase/06-wall-hooks.jpg',
        href: '/products?category=wall-hooks',
    },
    {
        id: 'bathroom-shelf',
        label: 'Bath Organizers',
        tag: 'Moisture-Safe · Wall Mount',
        imageUrl: '/images/hero-showcase/08-bathroom-shelf.jpg',
        href: '/products?category=bathroom-accessories',
    },
    {
        id: 'cleaning-brush',
        label: 'Cleaning Brushes',
        tag: 'Soft Bristles · Car & Home',
        imageUrl: '/images/hero-showcase/10-cleaning-brush.jpg',
        href: '/products?category=cleaning-brushes',
    },
    {
        id: 'door-guard',
        label: 'Door Guards',
        tag: 'Draft & Dust Seal · Easy Fit',
        imageUrl: '/images/hero-showcase/11-door-guard.jpg',
        href: '/products?category=door-guard',
    },
    {
        id: 'faucets',
        label: 'Faucets',
        tag: '360° Swivel · Water Saver',
        imageUrl: '/images/hero-showcase/12-faucets.jpg',
        href: '/products?category=faucets',
    },
    {
        id: 'kids-toy',
        label: 'Kids Study & Toys',
        tag: 'Safe Wood · Play & Learn',
        imageUrl: '/images/hero-showcase/13-kids-toy.jpg',
        href: '/products?category=kids-toy',
    },
    {
        id: 'home-workspace',
        label: 'Workspaces',
        tag: 'Compact · Clutter-Free Setup',
        imageUrl: '/images/hero-showcase/14-home-workspace.jpg',
        href: '/products?category=school-stationery',
    },
];

const PILL_COUNT = 6;

export function HeroShowcaseGallery({ productCount }: { productCount: number }) {
    const [activeIdx, setActiveIdx] = useState(0);
    const [isPaused, setIsPaused] = useState(false);
    const pointerStartXRef = useRef<number | null>(null);
    const total = DECK_SLIDES.length;

    const goNext = useCallback(() => {
        setActiveIdx((prev) => (prev + 1) % total);
    }, [total]);

    const goPrev = useCallback(() => {
        setActiveIdx((prev) => (prev - 1 + total) % total);
    }, [total]);

    useEffect(() => {
        if (isPaused || typeof window === 'undefined') return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const timer = window.setInterval(goNext, 4000);
        return () => window.clearInterval(timer);
    }, [isPaused, goNext]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        pointerStartXRef.current = e.clientX;
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (pointerStartXRef.current === null) return;
        const deltaX = e.clientX - pointerStartXRef.current;
        pointerStartXRef.current = null;
        if (Math.abs(deltaX) < 40) return;
        if (deltaX < 0) {
            goNext();
        } else {
            goPrev();
        }
    };

    const prevItem = DECK_SLIDES[(activeIdx - 1 + total) % total];
    const activeItem = DECK_SLIDES[activeIdx];
    const nextItem = DECK_SLIDES[(activeIdx + 1) % total];

    return (
        <div
            className="flex flex-col gap-4 select-none"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* V11 Stacked Photo Deck Stage with Swipe + Left/Right Navigation */}
            <div
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                className="relative flex h-[360px] touch-pan-y items-center justify-center sm:h-[430px]"
            >
                {/* Back Left Card */}
                <button
                    type="button"
                    onClick={goPrev}
                    aria-label={`Previous slide: ${prevItem.label}`}
                    className="border-line bg-white absolute top-7 left-1 h-[290px] w-[58%] -rotate-3 overflow-hidden rounded-[22px] border opacity-90 shadow-sm transition-all duration-300 hover:-translate-x-1 hover:opacity-100 sm:left-2 sm:h-[360px] sm:w-[62%]"
                >
                    <img src={prevItem.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </button>

                {/* Back Right Card */}
                <button
                    type="button"
                    onClick={goNext}
                    aria-label={`Next slide: ${nextItem.label}`}
                    className="border-line bg-white absolute top-9 right-1 h-[290px] w-[58%] rotate-3 overflow-hidden rounded-[22px] border opacity-85 shadow-sm transition-all duration-300 hover:translate-x-1 hover:opacity-100 sm:right-2 sm:h-[360px] sm:w-[62%]"
                >
                    <img src={nextItem.imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                </button>

                {/* Front Featured Card */}
                <div className="relative z-10 h-[335px] w-[76%] overflow-hidden rounded-[24px] border-2 border-white bg-white shadow-[var(--shadow-lift)] sm:h-[400px] sm:w-[72%]">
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
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <span
                            aria-hidden="true"
                            className="from-charcoal/85 via-charcoal/15 absolute inset-0 bg-gradient-to-t to-transparent"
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

                            <span className="text-forest shrink-0 rounded-full bg-white px-3 py-1 text-xs font-semibold shadow-xs">
                                {productCount > 0 ? `${productCount} Curated` : 'Curated'}
                            </span>
                        </div>
                    </Link>
                </div>

                {/* Swiper Prev / Next Buttons */}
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
            </div>

            {/* Deck Category Selector Pills + Progress Indicator */}
            <div className="flex flex-wrap items-center justify-center gap-2">
                {DECK_SLIDES.slice(0, PILL_COUNT).map((slide, idx) => {
                    const active = idx === activeIdx;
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
        </div>
    );
}
