import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';

export interface LinkSpec {
    label: string;
    href: string;
}

export function isExternalHref(href: string): boolean {
    return /^https?:\/\//i.test(href);
}

export function SmartLink({
    link,
    className,
    children,
}: {
    link: LinkSpec;
    className?: string;
    children?: ReactNode;
}) {
    if (!link.href || !link.label) return null;
    const content = children ?? link.label;
    if (isExternalHref(link.href) || link.href.startsWith('mailto:') || link.href.startsWith('tel:')) {
        const newTab = isExternalHref(link.href);
        return (
            <a
                href={link.href}
                className={className}
                {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
                {content}
                {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
            </a>
        );
    }
    return (
        <Link href={link.href} className={className}>
            {content}
        </Link>
    );
}

export function ArrowLink({ link, className = '' }: { link: LinkSpec; className?: string }) {
    return (
        <SmartLink
            link={link}
            className={`group text-forest hover:text-leaf-ink inline-flex min-h-8 items-center gap-1.5 text-xs font-semibold tracking-wide uppercase ${className}`}
        >
            {link.label}
            <ArrowRight aria-hidden="true" strokeWidth={2} className="size-3.5 transition-transform group-hover:translate-x-1" />
        </SmartLink>
    );
}

export function PillButton({ link, className = '' }: { link: LinkSpec; className?: string }) {
    return (
        <SmartLink link={link} className={`btn btn-leaf group ${className}`}>
            {link.label}
            <ArrowRight aria-hidden="true" strokeWidth={2} className="size-3.5 transition-transform group-hover:translate-x-1" />
        </SmartLink>
    );
}

export function SectionHeading({
    id,
    heading,
    intro,
    aside,
    align = 'left',
    as: Tag = 'h2',
    immediate = false,
}: {
    id?: string;
    heading: string;
    intro?: string;
    aside?: ReactNode;
    align?: 'left' | 'center';
    as?: 'h1' | 'h2';
    immediate?: boolean;
}) {
    if (!heading && !intro && !aside) return null;
    return (
        <AnimateOnScroll
            immediate={immediate}
            className={`mb-5 flex flex-col gap-2 md:flex-row md:items-end md:justify-between ${
                align === 'center' ? 'text-center md:flex-col md:items-center' : ''
            }`}
        >
            <div className={align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-2xl'}>
                {heading ? (
                    <Tag id={id} className="heading-display text-2xl leading-tight md:text-3xl">
                        {heading}
                        {align === 'left' ? (
                            <span
                                aria-hidden="true"
                                className="bg-forest/70 ml-3 inline-block h-0.5 w-10 translate-y-[-0.35em]"
                            />
                        ) : null}
                    </Tag>
                ) : null}
                {intro ? <p className="text-charcoal/85 mt-2 text-base">{intro}</p> : null}
            </div>
            {aside}
        </AnimateOnScroll>
    );
}
