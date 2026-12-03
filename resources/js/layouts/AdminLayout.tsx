import { Head, Link, router, usePage } from '@inertiajs/react';
import { ExternalLink, LogOut, Menu, Plus, Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AdminCommandPalette } from '@/components/admin/AdminCommandPalette';
import { AdminSidebarNav } from '@/components/admin/AdminSidebarNav';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button, buttonVariants } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useFlash } from '@/hooks/use-flash';
import { getInitials } from '@/lib/formatters';
import { adminRoutes, getAdminPageTitle, storefrontRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { SharedData } from '@/types';

export function AdminLayout({ children, title }: { children: React.ReactNode; title?: string }) {
    const page = usePage<SharedData>();
    const pathname = page.url.split('?')[0] || adminRoutes.dashboard();
    const user = page.props.auth.user;
    const brandName = page.props.adminMeta?.brandName || 'Radiant';
    const activeProductsCount = page.props.adminMeta?.activeProductsCount ?? 0;

    const [commandOpen, setCommandOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    useFlash();

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
                event.preventDefault();
                setCommandOpen((prev) => !prev);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, []);

    const initials = getInitials(user?.name);
    const pageHeading = title || getAdminPageTitle(pathname);

    return (
        <div className="admin-shell flex min-h-screen bg-canvas">
            <Head title={`${pageHeading} | Admin`} />

            <aside className="hidden lg:block w-[244px] shrink-0 border-r border-border bg-white">
                <div className="sticky top-0 h-screen">
                    <AdminSidebarNav
                        pathname={pathname}
                        brandName={brandName}
                        activeProductsCount={activeProductsCount}
                        user={user}
                    />
                </div>
            </aside>

            <aside className="hidden md:block lg:hidden w-[64px] shrink-0 border-r border-border bg-white">
                <div className="sticky top-0 h-screen">
                    <AdminSidebarNav
                        pathname={pathname}
                        brandName={brandName}
                        activeProductsCount={activeProductsCount}
                        user={user}
                        compact
                    />
                </div>
            </aside>

            <div className="flex min-w-0 flex-1 flex-col">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-border bg-white px-4 sm:px-6">
                    <div className="flex min-w-0 items-center gap-2.5">
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" aria-label="Open menu" className="h-9 w-9 shrink-0 md:hidden">
                                    <Menu className="h-5 w-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-[272px] max-w-[85vw] p-0">
                                <SheetHeader className="sr-only">
                                    <SheetTitle>Admin Navigation</SheetTitle>
                                </SheetHeader>
                                <AdminSidebarNav
                                    pathname={pathname}
                                    brandName={brandName}
                                    activeProductsCount={activeProductsCount}
                                    user={user}
                                    onNavigate={() => setMobileOpen(false)}
                                />
                            </SheetContent>
                        </Sheet>

                        <h1 className="truncate font-heading text-lg font-semibold text-foreground sm:text-xl">{pageHeading}</h1>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            aria-label="Quick jump"
                            onClick={() => setCommandOpen(true)}
                            className="h-9 w-9 sm:hidden"
                        >
                            <Search className="h-4 w-4" />
                        </Button>

                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setCommandOpen(true)}
                            className="hidden sm:inline-flex h-9 w-52 justify-between text-sm text-muted-foreground"
                        >
                            <span className="flex items-center gap-2">
                                <Search className="h-4 w-4" />
                                Quick jump...
                            </span>
                            <kbd className="rounded border border-border bg-canvas px-1.5 py-0.5 text-[11px]">⌘K</kbd>
                        </Button>

                        <a
                            href={storefrontRoutes.home()}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'hidden sm:inline-flex h-9 text-sm')}
                        >
                            Storefront
                            <ExternalLink className="ml-1.5 h-4 w-4" />
                        </a>

                        <Link href={adminRoutes.productCreate()} className={cn(buttonVariants({ size: 'sm' }), 'h-9 px-3 text-sm sm:px-3.5')}>
                            <Plus className="mr-1 h-4 w-4" />
                            <span className="sm:hidden">New</span>
                            <span className="hidden sm:inline">New Product</span>
                        </Link>

                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" aria-label="Account menu" className="h-9 w-9 rounded-full">
                                    <Avatar className="h-8 w-8 border border-border">
                                        <AvatarFallback className="bg-accent text-xs font-semibold text-accent-foreground">
                                            {initials}
                                        </AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-52">
                                <DropdownMenuLabel className="text-sm">
                                    <p className="font-medium text-foreground">{user?.name}</p>
                                    <p className="truncate text-xs font-normal text-muted-foreground">{user?.email}</p>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild className="sm:hidden">
                                    <a href={storefrontRoutes.home()} target="_blank" rel="noopener noreferrer">
                                        View Storefront
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href={adminRoutes.settings()}>Settings</Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <a href={storefrontRoutes.sitemapXml()} target="_blank" rel="noopener noreferrer">
                                        View XML Sitemap
                                    </a>
                                </DropdownMenuItem>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem
                                    onSelect={() => router.post(adminRoutes.logout())}
                                    className="cursor-pointer text-destructive focus:text-destructive"
                                >
                                    <LogOut className="mr-2 h-4 w-4" />
                                    Sign out
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6">
                    <ErrorBoundary fallbackTitle="Admin section encountered a rendering issue">{children}</ErrorBoundary>
                </main>
            </div>

            <AdminCommandPalette open={commandOpen} onOpenChange={setCommandOpen} />
        </div>
    );
}
