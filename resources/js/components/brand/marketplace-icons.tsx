import { cn } from '@/lib/utils';

type IconProps = { className?: string };

/** Amazon smile mark (ported from la-foresta-next). */
export function AmazonBrandIcon({ className }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn('size-5 shrink-0', className)}>
            <circle cx="10.8" cy="9.2" r="3.5" fill="none" stroke="#111111" strokeWidth="2.6" />
            <path d="M14.4 5.4v8.2" fill="none" stroke="#111111" strokeWidth="2.6" />
            <path d="M3.5 16.4c5.2 3.6 11.4 3.4 16.2-.2" fill="none" stroke="#E47911" strokeWidth="2" />
            <path d="M17.2 14.9l3 1.2-1.3 2.9" fill="none" stroke="#E47911" strokeWidth="2" />
        </svg>
    );
}

/** Flipkart mark (ported from la-foresta-next). */
export function FlipkartBrandIcon({ className }: IconProps) {
    return (
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={cn('size-5 shrink-0', className)}>
            <path d="M10.2 20.5l2.3-11.6c.4-2 1.8-3.4 4.4-3.4" fill="none" stroke="#FFE500" strokeWidth="3.4" />
            <path d="M8.6 11.8h8.2" fill="none" stroke="#FFE500" strokeWidth="3.2" />
        </svg>
    );
}

export const AmazonIcon = AmazonBrandIcon;
export const FlipkartIcon = FlipkartBrandIcon;

const stroke = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.75,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
};

export function SocialIcon({ platform, className = 'size-5' }: IconProps & { platform: string }) {
    switch (platform) {
        case 'instagram':
            return (
                <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
                    <rect x="4" y="4" width="16" height="16" rx="5" />
                    <circle cx="12" cy="12" r="3.5" />
                    <circle cx="17" cy="7" r=".9" fill="currentColor" />
                </svg>
            );
        case 'facebook':
            return (
                <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
                    <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5z" />
                </svg>
            );
        case 'youtube':
            return (
                <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
                    <rect x="3" y="6" width="18" height="12" rx="4" />
                    <path d="M10 9.5v5l4.5-2.5L10 9.5z" />
                </svg>
            );
        case 'pinterest':
            return (
                <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
                    <circle cx="12" cy="12" r="9" />
                    <path d="M11.5 8.5c-3 0-4.5 2-4.5 3.8 0 1.1.5 2 1.5 2.3M11 16.5l1.5-6M12 10.5c1.5-1 4 0 4 2 0 1.8-1.5 3-3.2 3" />
                </svg>
            );
        case 'x':
            return (
                <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
                    <path d="M4 4l11.733 16H20L8.267 4z" />
                    <path d="M4 20l6.768-6.768M13.228 10.772L20 4" />
                </svg>
            );
        case 'linkedin':
            return (
                <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...stroke}>
                    <rect x="3" y="3" width="18" height="18" rx="3" />
                    <path d="M7.5 10.5v6M7.5 7.5v.01M11 16.5v-6M11 13c0-1.7 1-2.5 2.3-2.5S16 11.3 16 13v3.5" />
                </svg>
            );
        default:
            return null;
    }
}

export const socialLabels: Record<string, string> = {
    instagram: 'Instagram',
    facebook: 'Facebook',
    youtube: 'YouTube',
    pinterest: 'Pinterest',
    x: 'X (Twitter)',
    linkedin: 'LinkedIn',
};
