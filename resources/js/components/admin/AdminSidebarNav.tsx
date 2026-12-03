import { Link } from '@inertiajs/react';
import { RadiantLogo } from '@/components/brand/radiant-logo';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ADMIN_NAV_GROUPS } from '@/constants/navigation';
import { getInitials } from '@/lib/formatters';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { AdminUser } from '@/types';

interface AdminSidebarNavProps {
    pathname: string;
    brandName: string;
    activeProductsCount: number;
    user: AdminUser | null;
    compact?: boolean;
    onNavigate?: () => void;
}

export function AdminSidebarNav({
    pathname,
    brandName,
    activeProductsCount,
    user,
    compact = false,
    onNavigate,
}: AdminSidebarNavProps) {
    const initials = getInitials(user?.name);

    return (
        <div className="flex h-full flex-col">
            <div className="flex h-16 items-center border-b border-border px-4">
                <Link href={adminRoutes.dashboard()} className="flex items-center gap-2">
                    {compact ? (
                        <span className="flex h-8 w-8 items-center justify-center rounded-md border border-primary/40 bg-accent font-heading text-sm font-extrabold text-primary">
                            R
                        </span>
                    ) : (
                        <RadiantLogo brandName={brandName} size="sm" />
                    )}
                </Link>
            </div>

            <nav aria-label="Admin navigation" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
                {ADMIN_NAV_GROUPS.map((group) => (
                    <div key={group.label} className="space-y-1">
                        {!compact ? (
                            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                {group.label}
                            </p>
                        ) : null}

                        {group.items.map((item) => {
                            const Icon = item.icon;
                            const isActive =
                                pathname === item.href ||
                                (item.href !== adminRoutes.dashboard() && pathname.startsWith(item.href));

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={onNavigate}
                                    title={compact ? item.title : undefined}
                                    className={cn(
                                        'relative flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-accent text-accent-foreground'
                                            : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                                        compact && 'justify-center px-0',
                                    )}
                                >
                                    {isActive ? (
                                        <span aria-hidden="true" className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r bg-primary" />
                                    ) : null}
                                    <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.75} />
                                    {!compact ? (
                                        <>
                                            <span className="flex-1 truncate">{item.title}</span>
                                            {item.badgeKey === 'products' ? (
                                                <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold tabular-nums text-accent-foreground">
                                                    {activeProductsCount}
                                                </span>
                                            ) : null}
                                        </>
                                    ) : null}
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>

            {user ? (
                <div className="border-t border-border p-3.5">
                    <div className={cn('flex items-center gap-2.5', compact && 'justify-center')}>
                        <Avatar className="h-8 w-8 border border-border">
                            <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        {!compact ? (
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-foreground">{user.name}</p>
                                <p className="truncate text-xs text-muted-foreground">{user.role}</p>
                            </div>
                        ) : null}
                    </div>
                </div>
            ) : null}
        </div>
    );
}
