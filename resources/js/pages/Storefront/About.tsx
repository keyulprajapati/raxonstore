import { CheckCircle2, Globe2, Layers, ShieldCheck, Truck, Wrench } from 'lucide-react';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { PurposeHighlightsSection } from '@/components/storefront/brand-story-section';
import { CtaBannerSection } from '@/components/storefront/cta-banner';
import { PillButton, SectionHeading } from '@/components/storefront/sections-shared';
import { SeoHead } from '@/components/storefront/seo-head';
import { StorefrontLayout } from '@/layouts/StorefrontLayout';
import type { SeoMetadata } from '@/types';

interface AboutProps {
    seo: SeoMetadata;
    brandName: string;
    heroHeadline: string;
    heroBody: string;
}

const PILLARS = [
    {
        icon: Layers,
        title: 'Space-Saving Design',
        text: 'Foldable and portable formats built for compact bedrooms, living rooms, and study corners.',
    },
    {
        icon: Wrench,
        title: 'Everyday Ergonomics',
        text: 'Adjustable heights and clean angles for comfortable work-from-home and reading routines.',
    },
    {
        icon: Globe2,
        title: 'Verified Marketplaces',
        text: 'Direct links to official Amazon India and Flipkart product pages for trusted delivery and returns.',
    },
] as const;

const BUILD_STANDARDS = [
    { icon: CheckCircle2, title: 'Clean Finishes', text: 'Minimalist tones that suit modern interiors' },
    { icon: ShieldCheck, title: 'Sturdy Hardware', text: 'Engineered wood and reliable steel brackets' },
    { icon: Wrench, title: 'DIY Setup', text: 'Quick assembly with straightforward instructions' },
    { icon: Truck, title: 'Pan-India Delivery', text: 'Fast fulfillment via official marketplaces' },
] as const;

export default function About({ seo, brandName, heroHeadline, heroBody }: AboutProps) {
    return (
        <StorefrontLayout>
            <SeoHead seo={seo} />

            {/* Opening Image + Text Hero */}
            <section
                aria-labelledby="about-hero-title"
                className="bg-white py-8 md:py-12 flex items-center lg:min-h-[min(44rem,calc(100dvh-8rem))]"
            >
                <div className="container-lf grid items-center gap-6 lg:grid-cols-2 lg:gap-10">
                    <AnimateOnScroll variant="slide-right" immediate delayMs={80} className="relative aspect-[4/3] overflow-hidden rounded-[var(--radius-card)] lg:order-2 lg:aspect-[5/4]">
                        <img
                            src="/images/hero-workspace.jpg"
                            alt={`${brandName} space-saving home workspace`}
                            fetchPriority="high"
                            className="h-full w-full object-cover"
                        />
                    </AnimateOnScroll>

                    <AnimateOnScroll variant="slide-left" immediate className="min-w-0">
                        <p className="eyebrow mb-2">Our Story</p>
                        <h1
                            id="about-hero-title"
                            className="font-display text-forest text-2xl leading-tight font-bold md:text-3xl xl:text-4xl"
                        >
                            {heroHeadline}
                        </h1>
                        <div className="prose-lf mt-4 xl:text-lg">
                            <p>{heroBody}</p>
                            <p>
                                Every {brandName} essential is designed to reclaim floor space, simplify setup, and stay dependable through everyday work and home organization.
                            </p>
                        </div>
                        <PillButton link={{ label: 'Explore our products', href: '/products' }} className="mt-5" />
                    </AnimateOnScroll>
                </div>
            </section>

            {/* What we stand for */}
            <section aria-labelledby="about-stand-title" className="bg-cream py-8 md:py-10">
                <div className="container-lf">
                    <SectionHeading id="about-stand-title" heading="What we stand for" />
                    <ul className="grid gap-4 md:grid-cols-3">
                        {PILLARS.map((item, idx) => {
                            const PillarIcon = item.icon;
                            return (
                                <li key={item.title} className="h-full">
                                    <AnimateOnScroll
                                        variant="scale-up"
                                        delayMs={idx * 75}
                                        className="border-line bg-card-soft flex h-full gap-3 rounded-[var(--radius-card)] border p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
                                    >
                                        <span className="border-forest/60 text-forest grid size-12 shrink-0 place-items-center rounded-full border-[1.5px]">
                                            <PillarIcon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                                        </span>
                                        <div className="min-w-0">
                                            <h3 className="text-forest text-base font-semibold">{item.title}</h3>
                                            <p className="text-charcoal/80 mt-1 text-sm">{item.text}</p>
                                        </div>
                                    </AnimateOnScroll>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </section>

            <PurposeHighlightsSection />

            {/* How we make it */}
            <section aria-labelledby="about-build-title" className="bg-white py-8 md:py-10">
                <div className="container-lf">
                    <SectionHeading id="about-build-title" heading="How we build it" />
                    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {BUILD_STANDARDS.map((item, idx) => {
                            const BuildIcon = item.icon;
                            return (
                                <li key={item.title} className="h-full">
                                    <AnimateOnScroll
                                        variant="fade-up"
                                        delayMs={idx * 70}
                                        className="border-line bg-card-soft flex h-full gap-3 rounded-[var(--radius-card)] border p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
                                    >
                                        <span className="border-forest/60 text-forest grid size-12 shrink-0 place-items-center rounded-full border-[1.5px]">
                                            <BuildIcon aria-hidden="true" className="size-6" strokeWidth={1.75} />
                                        </span>
                                        <div className="min-w-0">
                                            <h3 className="text-forest text-base font-semibold">{item.title}</h3>
                                            <p className="text-charcoal/80 mt-1 text-sm">{item.text}</p>
                                        </div>
                                    </AnimateOnScroll>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </section>

            <CtaBannerSection
                heading={`Find ${brandName} on Amazon and Flipkart`}
                text="Every product page links straight to its official marketplace listing."
                cta={{ label: 'Shop all products', href: '/products' }}
                background="forest"
            />
        </StorefrontLayout>
    );
}
