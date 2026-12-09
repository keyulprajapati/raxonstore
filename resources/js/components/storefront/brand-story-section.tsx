import { CheckCircle2, Layers, ShieldCheck, Sparkles, Truck, Wrench } from 'lucide-react';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { PillButton } from '@/components/storefront/sections-shared';

const PURPOSE_PILLARS = [
    {
        icon: Layers,
        title: 'Ergonomic Study Tables',
        text: 'Smooth matte tops built for daily laptops & study.',
        imageUrl: '/images/raxon/school-stationery/adjustable-study-table-green.png',
    },
    {
        icon: Wrench,
        title: 'Modular Storage Racks',
        text: 'Multi-layer racks designed to organize compact rooms.',
        imageUrl: '/images/raxon/multipurpose-rack/4-layer-storage-rack-plastic.jpg',
    },
    {
        icon: Sparkles,
        title: 'Modern Home Utility',
        text: 'Practical kitchen & cleaning essentials for daily ease.',
        imageUrl: '/images/raxon/kitchen-tools/stainless-steel-dish-racks.jpg',
    },
    {
        icon: ShieldCheck,
        title: 'Verified Delivery',
        text: 'Fulfilled directly on Amazon & Flipkart.',
        imageUrl: '/images/hero-workspace.jpg',
    },
] as const;

export function PurposeHighlightsSection() {
    return (
        <section aria-labelledby="purpose-title" className="bg-cream-deep py-8 md:py-12">
            <div className="container-lf grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:items-center">
                <AnimateOnScroll variant="slide-left" className="min-w-0">
                    <p className="eyebrow mb-2">Design &amp; Materials</p>
                    <h2 id="purpose-title" className="heading-display text-2xl leading-tight md:text-3xl">
                        Crafted with Purpose.
                    </h2>
                    <p className="text-charcoal/85 mt-3 max-w-md text-base">
                        We combine thoughtful ergonomics with durable everyday materials to turn compact corners into productive, clutter-free spaces.
                    </p>
                    <PillButton link={{ label: 'Explore our story', href: '/about' }} className="mt-4 px-3.5" />
                </AnimateOnScroll>

                <ul className="grid grid-cols-2 gap-3.5 md:grid-cols-4">
                    {PURPOSE_PILLARS.map((item, idx) => (
                        <li key={item.title} className="h-full">
                            <AnimateOnScroll
                                variant="scale-up"
                                delayMs={idx * 70}
                                className="group flex h-full flex-col items-center rounded-2xl border border-line bg-white p-3.5 text-center shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
                            >
                                <span className="card-media relative mb-3 block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line/60 p-2">
                                    <img
                                        src={item.imageUrl}
                                        alt={item.title}
                                        loading="lazy"
                                        decoding="async"
                                        className="h-full w-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
                                    />
                                </span>
                                <h3 className="text-forest text-sm font-semibold sm:text-base">{item.title}</h3>
                                <p className="text-charcoal/80 mt-1 text-xs sm:text-sm">{item.text}</p>
                            </AnimateOnScroll>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

const STORY_BADGES = [
    { icon: Layers, title: 'Compact Engineering', text: 'Designed for smart floor & wall use' },
    { icon: CheckCircle2, title: 'Ergonomic Comfort', text: 'Work or study comfortably anywhere' },
    { icon: ShieldCheck, title: 'Reliable Quality', text: 'Durable frames & hardware' },
    { icon: Truck, title: 'Official Marketplaces', text: 'Amazon & Flipkart fulfillment' },
] as const;

export function BrandStorySection({ brandName }: { brandName: string }) {
    return (
        <section aria-labelledby="brand-story-title" className="bg-cream py-8 md:py-10 xl:py-12">
            <div className="container-lf grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] xl:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)_minmax(0,0.95fr)] xl:gap-6">
                <AnimateOnScroll variant="slide-left" className="relative min-h-72 overflow-hidden rounded-2xl shadow-[var(--shadow-card)] lg:min-h-[26rem]">
                    <img
                        src="/images/hero-workspace.jpg"
                        alt={`${brandName} minimalist home workspace`}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                    />
                    <div
                        aria-hidden="true"
                        className="from-forest-deep/80 via-forest-deep/35 absolute inset-0 bg-gradient-to-r to-transparent"
                    />
                    <p className="font-display absolute inset-y-0 left-0 flex max-w-[16ch] items-center p-5 text-2xl leading-tight font-bold text-white md:p-6 md:text-3xl">
                        Smart Living. Built to Last.
                    </p>
                </AnimateOnScroll>

                <AnimateOnScroll variant="fade-up" delayMs={80} className="flex min-w-0 flex-col justify-center">
                    <p className="eyebrow mb-2">About {brandName}</p>
                    <h2 id="brand-story-title" className="heading-display text-2xl md:text-3xl">
                        Our Story
                        <span
                            aria-hidden="true"
                            className="bg-forest/70 ml-3 inline-block h-0.5 w-10 translate-y-[-0.35em]"
                        />
                    </h2>
                    <div className="prose-lf text-charcoal/90 mt-3">
                        <p>
                            {brandName} was built around a practical idea: thoughtful furniture and organizers should maximize your space without complicating assembly or daily routines.
                        </p>
                        <p>
                            From adjustable laptop tables and foldable wall desks to floating shelves and home utility tools, every item links straight to verified Amazon and Flipkart listings.
                        </p>
                    </div>
                    <PillButton link={{ label: 'Our story', href: '/about' }} className="mt-4 self-start px-3.5" />
                </AnimateOnScroll>

                <div className="flex items-center lg:col-span-2 xl:col-span-1">
                    <ul className="bg-cream-deep/80 border-line grid w-full grid-cols-1 gap-3 rounded-2xl border p-4 sm:grid-cols-2 md:p-5 lg:grid-cols-4 xl:grid-cols-1">
                        {STORY_BADGES.map((badge, idx) => {
                            const BadgeIcon = badge.icon;
                            return (
                                <li key={badge.title}>
                                    <AnimateOnScroll
                                        variant="slide-right"
                                        delayMs={100 + idx * 65}
                                        className="flex min-w-0 items-start gap-3 rounded-xl bg-white p-3 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
                                    >
                                        <span className="border-forest/20 bg-accent text-forest grid size-11 shrink-0 place-items-center rounded-full border">
                                            <BadgeIcon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                                        </span>
                                        <span className="min-w-0 [overflow-wrap:break-word]">
                                            <strong className="text-forest block text-sm font-semibold">{badge.title}</strong>
                                            <span className="text-muted mt-0.5 block text-xs">{badge.text}</span>
                                        </span>
                                    </AnimateOnScroll>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </div>
        </section>
    );
}
