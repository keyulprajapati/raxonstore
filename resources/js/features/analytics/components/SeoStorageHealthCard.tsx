import { Link } from '@inertiajs/react';
import { Globe, HardDrive } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';

interface SeoStorageHealthCardProps {
    indexedPagesCount: number;
    mediaCount: number;
}

export function SeoStorageHealthCard({ indexedPagesCount, mediaCount }: SeoStorageHealthCardProps) {
    return (
        <Card className="flex h-full flex-col border-border shadow-none lg:col-span-4">
            <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">SEO &amp; Storage Health</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col justify-between gap-4 p-6">
                <div className="space-y-3">
                    <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3.5">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/70 text-primary">
                                <Globe className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-medium text-foreground">Sitemap Indexed Products</p>
                                <p className="text-xs text-muted-foreground">Live in /sitemap.xml</p>
                            </div>
                        </div>
                        <span className="font-heading text-lg font-semibold tabular-nums">{indexedPagesCount}</span>
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3.5">
                        <div className="flex items-center gap-3">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/70 text-primary">
                                <HardDrive className="h-4 w-4" />
                            </span>
                            <div>
                                <p className="text-sm font-medium text-foreground">Local Project Storage</p>
                                <p className="text-xs text-muted-foreground">Uploaded media assets</p>
                            </div>
                        </div>
                        <span className="font-heading text-lg font-semibold tabular-nums">{mediaCount}</span>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                    <Link href={adminRoutes.seo()} className={cn(buttonVariants({ variant: 'outline' }), 'h-10 text-xs font-medium')}>
                        Manage SEO
                    </Link>
                    <Link href={adminRoutes.sitemaps()} className={cn(buttonVariants({ variant: 'outline' }), 'h-10 text-xs font-medium')}>
                        Edit Sitemap
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
