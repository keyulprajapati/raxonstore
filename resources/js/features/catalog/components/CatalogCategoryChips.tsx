import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { ExplorerCategory } from '../types';

interface CatalogCategoryChipsProps {
    categories: ExplorerCategory[];
    totalCount: number;
    activeSlug: string;
    onSelect: (slug: string) => void;
}

export function CatalogCategoryChips({ categories, totalCount, activeSlug, onSelect }: CatalogCategoryChipsProps) {
    const railRef = useRef<HTMLDivElement>(null);
    const activeChipRef = useRef<HTMLButtonElement>(null);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(false);

    const updateScrollState = useCallback(() => {
        const el = railRef.current;
        if (!el) return;
        setCanScrollLeft(el.scrollLeft > 4);
        setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    }, []);

    useEffect(() => {
        updateScrollState();
        const el = railRef.current;
        if (!el) return;

        const onResize = () => updateScrollState();
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
    }, [categories.length, updateScrollState]);

    useEffect(() => {
        activeChipRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }, [activeSlug]);

    const scrollByAmount = (direction: -1 | 1) => {
        const el = railRef.current;
        if (!el) return;
        const step = Math.max(220, Math.floor(el.clientWidth * 0.65));
        el.scrollBy({ left: direction * step, behavior: 'smooth' });
    };

    return (
        <div role="group" aria-label="Filter products by category" className="relative flex items-center gap-1.5">
            {canScrollLeft ? (
                <button
                    type="button"
                    onClick={() => scrollByAmount(-1)}
                    aria-label="Scroll categories left"
                    className="border-line text-forest hover:bg-accent grid size-7 shrink-0 place-items-center rounded-full border bg-white shadow-xs transition-colors"
                >
                    <ChevronLeft className="size-4" aria-hidden="true" />
                </button>
            ) : null}

            <div
                ref={railRef}
                onScroll={updateScrollState}
                className="no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto scroll-smooth py-1"
            >
                <button
                    ref={!activeSlug ? activeChipRef : undefined}
                    type="button"
                    aria-pressed={!activeSlug}
                    onClick={() => onSelect('')}
                    className="border-line text-charcoal hover:border-forest/40 hover:bg-accent/60 hover:text-forest aria-pressed:border-forest aria-pressed:bg-forest inline-flex shrink-0 items-center gap-2 rounded-full border bg-white py-1 pr-3 pl-2 text-xs font-semibold whitespace-nowrap shadow-[var(--shadow-card)] transition-all aria-pressed:text-white"
                >
                    <span className="border-line bg-cream-deep text-forest grid size-6 shrink-0 place-items-center rounded-full border">
                        <LayoutGrid className="size-3.5" aria-hidden="true" />
                    </span>
                    <span>All</span>
                    <span
                        className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                            !activeSlug ? 'bg-white/20 text-white' : 'bg-cream-deep text-muted'
                        }`}
                    >
                        {totalCount}
                    </span>
                </button>

                {categories.map((category) => {
                    const active = category.slug === activeSlug;
                    return (
                        <button
                            key={category.id}
                            ref={active ? activeChipRef : undefined}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onSelect(active ? '' : category.slug)}
                            className="border-line text-charcoal hover:border-forest/40 hover:bg-accent/60 hover:text-forest aria-pressed:border-forest aria-pressed:bg-forest group inline-flex shrink-0 items-center gap-2 rounded-full border bg-white py-1 pr-2.5 pl-1.5 text-xs font-semibold whitespace-nowrap shadow-[var(--shadow-card)] transition-all aria-pressed:text-white"
                        >
                            <span className="card-media border-line grid size-6 shrink-0 place-items-center overflow-hidden rounded-full border bg-white">
                                {category.imageUrl ? (
                                    <img
                                        src={category.imageUrl}
                                        alt=""
                                        loading="lazy"
                                        className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                                    />
                                ) : (
                                    <LayoutGrid className="text-forest/50 size-3.5" aria-hidden="true" />
                                )}
                            </span>
                            <span>{category.name}</span>
                            <span
                                className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums ${
                                    active ? 'bg-white/20 text-white' : 'bg-cream-deep text-muted group-hover:bg-white group-hover:text-forest'
                                }`}
                            >
                                {category.count}
                            </span>
                        </button>
                    );
                })}
            </div>

            {canScrollRight ? (
                <button
                    type="button"
                    onClick={() => scrollByAmount(1)}
                    aria-label="Scroll categories right"
                    className="border-line text-forest hover:bg-accent grid size-7 shrink-0 place-items-center rounded-full border bg-white shadow-xs transition-colors"
                >
                    <ChevronRight className="size-4" aria-hidden="true" />
                </button>
            ) : null}
        </div>
    );
}
