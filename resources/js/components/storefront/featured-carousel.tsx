import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ProductCard } from '@/components/storefront/product-card';
import { SectionHeading } from '@/components/storefront/sections-shared';
import type { ExplorerProduct } from '@/features/catalog';

export function FeaturedProductsCarousel({ products }: { products: ExplorerProduct[] }) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [isPaused, setIsPaused] = useState(false);
    const [manualPaused, setManualPaused] = useState(false);

    const showcaseItems = products.filter((p) => p.isFeatured);
    const items = showcaseItems.length >= 4 ? showcaseItems : products.slice(0, 12);

    const effectivePaused = isPaused || manualPaused;

    useEffect(() => {
        if (items.length <= 1 || effectivePaused) return;
        if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            return;
        }

        const timer = window.setInterval(() => {
            const el = trackRef.current;
            if (!el) return;

            const stepSize = Math.max(260, Math.min(340, el.clientWidth * 0.72));
            const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 16;

            if (atEnd) {
                el.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                el.scrollBy({ left: stepSize, behavior: 'smooth' });
            }
        }, 3200);

        return () => window.clearInterval(timer);
    }, [items.length, effectivePaused]);

    if (items.length === 0) return null;

    function scrollStep(direction: -1 | 1) {
        const el = trackRef.current;
        if (!el) return;
        const stepSize = Math.max(260, Math.min(360, el.clientWidth * 0.75));
        if (direction === -1 && el.scrollLeft <= 12) {
            el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
        } else if (direction === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 12) {
            el.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
            el.scrollBy({ left: direction * stepSize, behavior: 'smooth' });
        }
    }

    return (
        <section
            aria-labelledby="trending-carousel-title"
            className="border-y border-line bg-cream-deep/65 py-8 md:py-10"
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            onFocusCapture={() => setIsPaused(true)}
            onBlurCapture={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setIsPaused(false);
                }
            }}
        >
            <div className="container-lf">
                <SectionHeading
                    id="trending-carousel-title"
                    heading="Trending & Featured"
                    intro="Auto-scrolling highlights from our most popular workspace and home organizers."
                    aside={
                        <div className="flex items-center gap-2 self-start md:self-end">
                            <button
                                type="button"
                                onClick={() => setManualPaused((v) => !v)}
                                aria-label={manualPaused ? 'Resume auto-scroll' : 'Pause auto-scroll'}
                                className="inline-flex h-8 items-center gap-1 rounded-full border border-line bg-white px-2.5 text-[11px] font-semibold text-forest shadow-xs hover:border-forest"
                            >
                                {manualPaused ? (
                                    <>
                                        <Play className="size-3 fill-current" />
                                        <span>Play</span>
                                    </>
                                ) : (
                                    <>
                                        <Pause className="size-3" />
                                        <span>Auto</span>
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollStep(-1)}
                                aria-label="Scroll featured products left"
                                className="grid size-8 place-items-center rounded-full border border-line bg-white text-forest shadow-xs transition-colors hover:border-forest hover:bg-forest hover:text-white"
                            >
                                <ChevronLeft className="size-4" />
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollStep(1)}
                                aria-label="Scroll featured products right"
                                className="grid size-8 place-items-center rounded-full border border-line bg-white text-forest shadow-xs transition-colors hover:border-forest hover:bg-forest hover:text-white"
                            >
                                <ChevronRight className="size-4" />
                            </button>
                        </div>
                    }
                />

                <div
                    ref={trackRef}
                    className="no-scrollbar flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 scroll-smooth"
                >
                    {items.map((product) => (
                        <div
                            key={product.id}
                            className="w-[78vw] max-w-[17.5rem] shrink-0 snap-start sm:w-[46vw] md:w-[31vw] lg:w-[23.5%] xl:w-[19.2%]"
                        >
                            <ProductCard product={product} />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
