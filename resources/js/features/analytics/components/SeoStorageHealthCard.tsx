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
        <Card className="border-border shadow-none lg:col-span-4">
            <CardHeader className="border-b border-border px-4 py-3.5">
                <CardTitle className="font-heading text-[15px] font-semibold">SEO &amp; Storage Health</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 p-4">
                <div className="flex items-center justify-between rounded-md border border-border bg-canvas px-3 py-2.5">
                    <div className="flex items-center gap-2">
                        <Globe className="h-4 w-4 text-primary" />
                        <div>
                            <p className="text-xs font-medium text-foreground">Sitemap Indexed Products</p>
                            <p className="text-[11px] text-muted-foreground">Live in /sitemap.xml</p>
                        </div>
                    </div>
                    <span className="font-heading text-base font-semibold tabular-nums">{indexedPagesCount}</span>
                </div>

                <div className="flex items-center justify-between rounded-md border border-border bg-canvas px-3 py-2.5">
                    <div className="flex items-center gap-2">
                        <HardDrive className="h-4 w-4 text-primary" />
                        <div>
                            <p className="text-xs font-medium text-foreground">Local Project Storage</p>
                            <p className="text-[11px] text-muted-foreground">Uploaded media assets</p>
                        </div>
                    </div>
                    <span className="font-heading text-base font-semibold tabular-nums">{mediaCount}</span>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link href={adminRoutes.seo()} className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 text-xs')}>
                        Manage SEO
                    </Link>
                    <Link href={adminRoutes.sitemaps()} className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-8 text-xs')}>
                        Edit Sitemap
                    </Link>
                </div>
            </CardContent>
        </Card>
    );
}
