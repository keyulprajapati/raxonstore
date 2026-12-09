import { useMarqueeDuration } from '@/hooks/use-marquee-duration';
import { Layers, ShieldCheck, Sparkles, Truck } from 'lucide-react';
import { useRef } from 'react';

export interface AnnouncementItem {
    icon: 'truck' | 'layers' | 'shield' | 'sparkles';
    text: string;
}

const DEFAULT_ANNOUNCEMENTS: AnnouncementItem[] = [
    { icon: 'truck', text: 'Fast Shipping on Amazon' },
    { icon: 'layers', text: 'Space-Saving Home & Study Essentials' },
    { icon: 'shield', text: 'Sturdy Everyday Engineering' },
    { icon: 'sparkles', text: 'Verified Official Storefront Links' },
];

function AnnouncementIcon({ icon }: { icon: AnnouncementItem['icon'] }) {
    const cls = 'size-[18px] shrink-0 text-[#9ccc65]';
    switch (icon) {
        case 'truck':
            return <Truck aria-hidden="true" className={cls} strokeWidth={1.75} />;
        case 'layers':
            return <Layers aria-hidden="true" className={cls} strokeWidth={1.75} />;
        case 'shield':
            return <ShieldCheck aria-hidden="true" className={cls} strokeWidth={1.75} />;
        case 'sparkles':
            return <Sparkles aria-hidden="true" className={cls} strokeWidth={1.75} />;
    }
}

/**
 * Announcement bar ported from la-foresta-next.
 * Desktop (lg+): static evenly-spaced row. Mobile/tablet: smooth CSS ticker that pauses on hover/press.
 */
export function AnnouncementBar({ items = DEFAULT_ANNOUNCEMENTS }: { items?: AnnouncementItem[] }) {
    const tickerRef = useRef<HTMLUListElement>(null);
    const tickerDuration = useMarqueeDuration(tickerRef, 38, items.length);

    if (!items || items.length === 0) return null;

    return (
        <div data-announcement className="on-dark bg-forest text-cream relative text-[0.8125rem]">
            <div role="region" aria-label="Announcements" className="container-lf flex min-h-11 items-center">
                <ul className="hidden w-full items-center justify-between gap-4 py-2 lg:flex">
                    {items.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 whitespace-nowrap">
                            <AnnouncementIcon icon={item.icon} />
                            <span>{item.text}</span>
                        </li>
                    ))}
                </ul>

                <div className="w-full overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_6%,#000_94%,transparent)] py-2 lg:hidden">
                    <ul
                        ref={tickerRef}
                        style={{ animationDuration: `${tickerDuration}s` }}
                        className="animate-ticker flex w-max hover:[animation-play-state:paused] active:[animation-play-state:paused] motion-reduce:animate-none"
                    >
                        {[...items, ...items].map((item, i) => (
                            <li
                                key={i}
                                aria-hidden={i >= items.length ? true : undefined}
                                className="flex items-center gap-2 px-3 whitespace-nowrap"
                            >
                                <AnnouncementIcon icon={item.icon} />
                                <span>{item.text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
