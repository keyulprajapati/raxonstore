import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { SectionHeading } from '@/components/storefront/sections-shared';
import { useMarqueeDuration } from '@/hooks/use-marquee-duration';
import { optimizeImageUrl } from '@/lib/images';
import { Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown, ChevronUp, LayoutGrid } from 'lucide-react';
import { useRef, useState } from 'react';

export interface HomeCategoryTile {
    id: string;
    name: string;
    slug: string;
    description: string;
    imageUrl: string;
    count: number;
}

export function CategoryTilesSection({ categories }: { categories: HomeCategoryTile[] }) {
    const [showAll, setShowAll] = useState(false);
    const marqueeRef = useRef<HTMLUListElement>(null);
    const marqueeDuration = useMarqueeDuration(marqueeRef, 38, categories.length);

    if (categories.length === 0) return null;

    const visibleCategories = showAll ? categories : categories.slice(0, 6);
    const hasMore = categories.length > 6;

    return (
        <section aria-label="Shop by category" className="bg-cream py-6 md:py-8">
            <div className="container-lf">
                <SectionHeading
                    heading="Shop by Category"
                    intro="Purpose-built furniture, workspace essentials, and smart organizers for every room."
                    aside={
                        <Link
                            href="/products"
                            className="group text-forest hover:text-leaf-ink inline-flex min-h-8 items-center gap-1.5 self-start text-xs font-semibold tracking-wide uppercase md:self-end"
                        >
                            All {categories.length} Categories
                            <ArrowRight aria-hidden="true" strokeWidth={2} className="size-3.5 transition-transform group-hover:translate-x-1" />
                        </Link>
                    }
                />

                {/* Continuous auto-scrolling category marquee */}
                <AnimateOnScroll
                    delayMs={60}
                    className="mb-6 overflow-hidden py-1 [mask-image:linear-gradient(90deg,transparent,#000_4%,#000_96%,transparent)]"
                >
                    <div aria-label="Quick category browse">
                        <ul
                            ref={marqueeRef}
                            style={{ animationDuration: `${marqueeDuration}s` }}
                            className="animate-marquee flex w-max gap-2.5 focus-within:[animation-play-state:paused] hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:animate-none motion-reduce:flex-wrap"
                        >
                            {[...categories, ...categories].map((cat, idx) => (
                                <li key={`${cat.id}-${idx}`} aria-hidden={idx >= categories.length ? true : undefined} className="shrink-0">
                                    <Link
                                        href={`/products?category=${cat.slug}`}
                                        tabIndex={idx >= categories.length ? -1 : undefined}
                                        className="group border-line hover:border-forest/40 hover:bg-accent/60 flex items-center gap-2 rounded-full border bg-white py-1 pr-2.5 pl-1.5 shadow-[var(--shadow-card)] transition-all hover:shadow-[var(--shadow-lift)]"
                                    >
                                        <span className="card-media border-line grid size-6 shrink-0 place-items-center overflow-hidden rounded-full border">
                                            {cat.imageUrl ? (
                                                <img
                                                    src={optimizeImageUrl(cat.imageUrl, 120)}
                                                    alt=""
                                                    loading="lazy"
                                                    decoding="async"
                                                    className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                                                />
                                            ) : (
                                                <LayoutGrid className="text-forest/50 size-3.5" />
                                            )}
                                        </span>
                                        <span className="text-charcoal group-hover:text-forest text-xs font-semibold whitespace-nowrap">{cat.name}</span>
                                        <span className="bg-cream-deep text-muted group-hover:text-forest rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums group-hover:bg-white">
                                            {cat.count}
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </AnimateOnScroll>

                {/* Modern Bento Category Tiles */}
                <ul className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                    {visibleCategories.map((cat, idx) => (
                        <li key={cat.id}>
                            <AnimateOnScroll variant="scale-up" delayMs={(idx % 6) * 55}>
                                <Link
                                    href={`/products?category=${cat.slug}`}
                                    className="group border-line bg-card-soft hover:border-forest/30 grid h-44 grid-cols-[1.25fr_1fr] overflow-hidden rounded-xl border shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-[var(--shadow-lift)] sm:h-48"
                                >
                                    <span className="flex min-w-0 flex-col justify-center gap-1 p-3.5 sm:p-4">
                                        <span className="bg-accent text-forest inline-flex w-fit items-center rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                                            {cat.count} {cat.count === 1 ? 'Product' : 'Products'}
                                        </span>
                                        <span className="font-display text-forest mt-0.5 line-clamp-2 text-xl leading-tight font-bold md:text-2xl">
                                            {cat.name}
                                        </span>
                                        {cat.description ? (
                                            <span className="text-charcoal/75 line-clamp-2 text-xs sm:text-sm">{cat.description}</span>
                                        ) : null}
                                        <span className="text-forest mt-auto inline-flex items-center gap-1.5 pt-1 text-xs font-semibold tracking-wider uppercase">
                                            Explore
                                            <ArrowRight
                                                aria-hidden="true"
                                                strokeWidth={2}
                                                className="size-3.5 transition-transform group-hover:translate-x-1"
                                            />
                                        </span>
                                    </span>
                                    <span className="card-media border-line/60 relative grid h-full w-full place-items-center overflow-hidden border-l">
                                        {cat.imageUrl ? (
                                            <img
                                                src={optimizeImageUrl(cat.imageUrl, 400)}
                                                alt={cat.name}
                                                loading="lazy"
                                                decoding="async"
                                                className="absolute inset-0 h-full w-full object-contain p-3 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.06]"
                                            />
                                        ) : (
                                            <LayoutGrid className="text-forest/40 size-8" />
                                        )}
                                    </span>
                                </Link>
                            </AnimateOnScroll>
                        </li>
                    ))}
                </ul>

                {hasMore ? (
                    <AnimateOnScroll delayMs={100} className="mt-4 flex justify-center">
                        <button
                            type="button"
                            onClick={() => setShowAll((prev) => !prev)}
                            className="btn btn-outline min-h-8 rounded-full px-3.5 py-1.5 text-[11px] uppercase"
                        >
                            {showAll ? (
                                <>
                                    Show Fewer Categories
                                    <ChevronUp aria-hidden="true" className="size-4" />
                                </>
                            ) : (
                                <>
                                    Show All {categories.length} Categories
                                    <ChevronDown aria-hidden="true" className="size-4" />
                                </>
                            )}
                        </button>
                    </AnimateOnScroll>
                ) : null}
            </div>
        </section>
    );
}
