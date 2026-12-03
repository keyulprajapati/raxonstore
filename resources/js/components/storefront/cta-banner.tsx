import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { SmartLink, type LinkSpec } from '@/components/storefront/sections-shared';

const ctaBackground = {
    forest: 'on-dark bg-forest text-cream',
    leaf: 'on-dark bg-leaf-ink text-white',
    cream: 'bg-cream-deep text-charcoal',
} as const;

export function CtaBannerSection({
    heading,
    text,
    cta,
    secondaryCta,
    background = 'forest',
    imageUrl,
    imageAlt = '',
}: {
    heading: string;
    text?: string;
    cta: LinkSpec;
    secondaryCta?: LinkSpec;
    background?: 'forest' | 'leaf' | 'cream';
    imageUrl?: string;
    imageAlt?: string;
}) {
    const dark = background !== 'cream';
    return (
        <section className="py-6 md:py-8">
            <div className="container-lf">
                <AnimateOnScroll
                    variant="scale-up"
                    className={`grid items-center gap-4 overflow-hidden rounded-[var(--radius-card)] ${ctaBackground[background]} ${
                        imageUrl ? 'md:grid-cols-[1.4fr_1fr]' : ''
                    }`}
                >
                    <div className="p-5 md:p-7">
                        <h2 className={`font-display text-xl font-bold md:text-3xl ${dark ? '' : 'text-forest'}`}>
                            {heading}
                        </h2>
                        {text ? <p className={`mt-2 max-w-xl ${dark ? 'opacity-90' : 'text-charcoal/85'}`}>{text}</p> : null}
                        <div className="mt-4 flex flex-wrap gap-2">
                            <SmartLink
                                link={cta}
                                className={`btn min-h-9 px-3.5 text-xs uppercase ${
                                    dark ? 'bg-cream text-forest hover:bg-cream-deep' : 'btn-primary'
                                }`}
                            />
                            {secondaryCta ? (
                                <SmartLink
                                    link={secondaryCta}
                                    className={`btn min-h-9 border px-3.5 text-xs uppercase ${
                                        dark ? 'border-cream/70 text-cream hover:bg-cream/10' : 'btn-outline'
                                    }`}
                                />
                            ) : null}
                        </div>
                    </div>
                    {imageUrl ? (
                        <div className="relative h-56 md:h-full md:min-h-64">
                            <img src={imageUrl} alt={imageAlt} loading="lazy" className="h-full w-full object-cover" />
                        </div>
                    ) : null}
                </AnimateOnScroll>
            </div>
        </section>
    );
}
