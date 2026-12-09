import { Link } from '@inertiajs/react';
import { MenuIcon } from 'lucide-react';
import * as React from 'react';
import { buttonVariants } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import type { NavLinkItem } from '@/types';

interface MobileNavProps {
    brandName: string;
    navLinks: NavLinkItem[];
    ctaLabel: string;
    ctaHref: string;
}

function NavAnchor({
    href,
    className,
    onNavigate,
    children,
}: {
    href: string;
    className?: string;
    onNavigate: () => void;
    children: React.ReactNode;
}) {
    if (href.startsWith('/')) {
        return (
            <Link href={href} className={className} onClick={onNavigate}>
                {children}
            </Link>
        );
    }
    const external = href.startsWith('http');
    return (
        <a
            href={href}
            target={external ? '_blank' : undefined}
            rel={external ? 'noopener noreferrer' : undefined}
            className={className}
            onClick={onNavigate}
        >
            {children}
        </a>
    );
}

export function MobileNav({ brandName, navLinks, ctaLabel, ctaHref }: MobileNavProps) {
    const [open, setOpen] = React.useState(false);
    const close = React.useCallback(() => setOpen(false), []);

    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
                <button type="button" aria-label="Open menu" className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'md:hidden')}>
                    <MenuIcon className="size-5" />
                </button>
            </SheetTrigger>
            <SheetContent side="right" className="gap-0">
                <SheetHeader className="border-b border-border pr-14">
                    <SheetTitle>{brandName}</SheetTitle>
                    <SheetDescription className="sr-only">Site navigation</SheetDescription>
                </SheetHeader>

                <nav aria-label="Mobile navigation" className="flex flex-col p-2 text-[15px] font-medium">
                    {navLinks.map((item, idx) => (
                        <NavAnchor
                            key={`${item.href}-${idx}`}
                            href={item.href}
                            onNavigate={close}
                            className="rounded-md px-3 py-3 text-foreground transition-colors hover:bg-surface-muted"
                        >
                            {item.label}
                        </NavAnchor>
                    ))}
                </nav>

                <div className="mt-auto border-t border-border p-4">
                    <NavAnchor href={ctaHref} onNavigate={close} className={cn(buttonVariants({ size: 'default' }), 'w-full')}>
                        {ctaLabel}
                    </NavAnchor>
                </div>
            </SheetContent>
        </Sheet>
    );
}
