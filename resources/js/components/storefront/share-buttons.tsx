import { useState } from 'react';
import { SocialIcon } from '@/components/brand/marketplace-icons';

const btnClass =
    'border-line text-forest hover:bg-cream-deep focus-visible:outline-leaf inline-flex size-8 items-center justify-center rounded-full border transition-colors';

const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
};

export function ShareButtons({ url, title }: { url: string; title: string }) {
    const [copied, setCopied] = useState(false);
    const u = encodeURIComponent(url);
    const text = encodeURIComponent(title);

    const links = [
        {
            label: 'Share on WhatsApp',
            href: `https://wa.me/?text=${text}%20${u}`,
            icon: (
                <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false" {...stroke}>
                    <path d="M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.3l-4.5 1.2z" />
                    <path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .7c-.9-.4-1.6-1.1-2-2l.7-1-1-2L9 8.5z" />
                </svg>
            ),
        },
        {
            label: 'Share on Facebook',
            href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
            icon: <SocialIcon platform="facebook" />,
        },
        {
            label: 'Share on X',
            href: `https://x.com/intent/post?text=${text}&url=${u}`,
            icon: <SocialIcon platform="x" />,
        },
    ];

    async function copy() {
        try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            window.prompt('Copy this link', url);
        }
    }

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="text-muted text-sm font-medium">Share</span>
            {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={btnClass}>
                    {l.icon}
                    <span className="sr-only">{l.label} (opens in a new tab)</span>
                </a>
            ))}
            <button type="button" onClick={copy} className={btnClass}>
                {copied ? (
                    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false" {...stroke}>
                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                ) : (
                    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false" {...stroke}>
                        <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
                    </svg>
                )}
                <span className="sr-only">Copy link</span>
            </button>
            <span role="status" className="text-leaf-ink text-sm">
                {copied ? 'Link copied' : ''}
            </span>
        </div>
    );
}
