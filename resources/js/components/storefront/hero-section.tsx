import { CheckCircle2, Layers, ShieldCheck, Star, Truck, Wrench } from 'lucide-react';
import type { HomeCategoryTile } from '@/components/storefront/category-tiles';
import { HeroShowcaseGallery } from '@/components/storefront/hero-showcase-gallery';
import { PillButton, SmartLink } from '@/components/storefront/sections-shared';

interface HeroSectionProps {
    brandName: string;
    badge?: string;
    title: string;
    subtitle: string;
    imageUrl?: string;
    primaryCtaLabel: string;
    primaryCtaHref: string;
    secondaryCtaLabel?: string;
    secondaryCtaHref?: string;
    productCount: number;
    categories?: HomeCategoryTile[];
}

function splitHeroLines(title: string): string[] {
    const trimmed = title.trim();
    if (!trimmed) return ['Smart.', 'Space-Saving.', '& Built.'];

    if (trimmed.includes('|')) {
        return trimmed
            .split('|')
            .map((s) => s.trim())
            .filter(Boolean)
            .slice(0, 3);
    }

    const words = trimmed.split(/\s+/);
    if (words.length <= 3) return words;

    const chunk = Math.ceil(words.length / 3);
    const lines: string[] = [];
    for (let i = 0; i < words.length; i += chunk) {
        lines.push(words.slice(i, i + chunk).join(' '));
    }
    return lines.slice(0, 3);
}

const TRUST_ITEMS = [
    { icon: Layers, label: 'Space Saving' },
    { icon: Wrench, label: 'Easy DIY' },
    { icon: ShieldCheck, label: 'Sturdy Build' },
    { icon: Truck, label: 'Fast Delivery' },
] as const;

export function HeroSection({
    brandName,
    title,
    subtitle,
    primaryCtaLabel,
    primaryCtaHref,
    secondaryCtaLabel,
    secondaryCtaHref,
    productCount,
    categories = [],
}: HeroSectionProps) {
    const headingLines = splitHeroLines(title);

    return (
        <section
            aria-labelledby="hero-title"
            className="hero-section bg-cream relative isolate flex flex-col justify-center overflow-hidden py-5 lg:py-6"
        >
            <div className="container-lf">
                <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
                    <div className="min-w-0 lg:col-span-5">
                        <h1
                            id="hero-title"
                            className="font-display text-forest text-[clamp(1.5rem,1rem+1.65vw,2.35rem)] leading-[1.08] font-extrabold tracking-tight uppercase"
                        >
                            {headingLines.map((line, i) => (
                                <span key={i} className="hero-line block overflow-hidden pb-0.5">
                                    <span>{line}</span>
                                </span>
                            ))}
                        </h1>

                        {subtitle ? (
                            <p className="hero-fade text-charcoal/90 mt-2.5 max-w-md text-[0.9375rem] leading-snug">
                                {subtitle}
                            </p>
                        ) : null}

                        <div className="hero-fade mt-4 flex flex-wrap gap-2">
                            <PillButton
                                link={{ label: primaryCtaLabel || 'Explore our products', href: primaryCtaHref || '/products' }}
                                className="min-h-9 px-3.5"
                            />
                            {secondaryCtaHref ? (
                                <SmartLink
                                    link={{ label: secondaryCtaLabel || 'Our Story', href: secondaryCtaHref }}
                                    className="btn btn-outline min-h-9 px-3 uppercase"
                                >
                                    <CheckCircle2 aria-hidden="true" className="text-leaf-ink size-3.5" strokeWidth={2} />
                                    <span>{secondaryCtaLabel || 'Our Story'}</span>
                                </SmartLink>
                            ) : null}
                        </div>

                        <ul
                            className="hero-fade mt-4 grid max-w-sm grid-cols-4 gap-1.5"
                            aria-label={`Why people choose ${brandName}`}
                        >
                            {TRUST_ITEMS.map((item, i) => {
                                const ItemIcon = item.icon;
                                return (
                                    <li
                                        key={i}
                                        className="flex flex-col items-center gap-1 text-center"
                                        style={{ animationDelay: `${0.26 + i * 0.06}s` }}
                                    >
                                        <span className="border-forest/70 bg-cream/80 text-forest grid size-9 place-items-center rounded-full border-[1.5px] transition-transform duration-300 hover:scale-105">
                                            <ItemIcon aria-hidden="true" className="size-4" strokeWidth={1.9} />
                                        </span>
                                        <span className="text-charcoal text-[11px] leading-tight">{item.label}</span>
                                    </li>
                                );
                            })}
                        </ul>

                        <div
                            className="hero-fade bg-cream-deep/60 border-line mt-4 flex w-fit max-w-full items-center gap-3 rounded-xl border px-3 py-2"
                            style={{ animationDelay: '0.45s' }}
                        >
                            <div className="min-w-0 text-xs">
                                <p className="flex items-center gap-1.5">
                                    <span className="flex gap-0.5 text-[#8a6a10]" aria-hidden="true">
                                        {Array.from({ length: 5 }, (_, i) => (
                                            <Star key={i} className="size-3.5 fill-current" strokeWidth={1.5} />
                                        ))}
                                    </span>
                                    <span className="text-forest text-xs font-bold">4.8/5</span>
                                </p>
                                <p className="text-charcoal/80 mt-0.5 text-[11px]">
                                    {productCount > 0
                                        ? `${productCount} verified essentials on Amazon`
                                        : 'Trusted across India on Amazon'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-7">
                        <HeroShowcaseGallery productCount={productCount} categories={categories} />
                    </div>
                </div>
            </div>
        </section>
    );
}
