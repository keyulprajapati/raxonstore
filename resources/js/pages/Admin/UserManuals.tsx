import {
    BarChart3,
    BookOpen,
    Download,
    ExternalLink,
    FolderTree,
    Globe,
    HardDrive,
    LayoutDashboard,
    Map,
    Package,
    RefreshCw,
    Settings,
    type LucideIcon,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { usePermissions } from '@/hooks/use-permissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminRoutes } from '@/lib/routes';

interface ModuleGuideItem {
    num: string;
    slug: string;
    title: string;
    summary: string;
    tasks: string[];
    icon: LucideIcon;
}

const MODULE_GUIDES: ModuleGuideItem[] = [
    {
        num: '01',
        slug: 'dashboard',
        title: 'Dashboard',
        summary: 'Your daily overview of live products, outbound Amazon clicks, indexed pages, and recent team activity.',
        tasks: ['Read top KPI totals', 'Inspect 14-day click bars', 'Jump straight to products & SEO'],
        icon: LayoutDashboard,
    },
    {
        num: '02',
        slug: 'products',
        title: 'Products',
        summary: 'Create new products manually, update details and photos, mark items Featured on Homepage, or change status in bulk.',
        tasks: ['Create & publish products', 'Edit existing products', 'Feature on homepage & bulk status'],
        icon: Package,
    },
    {
        num: '03',
        slug: 'categories',
        title: 'Categories',
        summary: 'Group items into shopping categories that power navigation filters and the homepage showcase pills.',
        tasks: ['Add new categories', 'Edit names & storefront visibility', 'Remove unused categories'],
        icon: FolderTree,
    },
    {
        num: '04',
        slug: 'seo-manager',
        title: 'SEO Manager',
        summary: 'Customize Google search titles, descriptions, and social sharing previews for Home, Products, and About pages.',
        tasks: ['Select a website page', 'Check live Google preview', 'Update SEO title & description'],
        icon: Globe,
    },
    {
        num: '05',
        slug: 'sitemaps',
        title: 'Sitemaps',
        summary: 'Control which storefront routes and extra custom links are published in /sitemap.xml for search engines.',
        tasks: ['Include/exclude routes', 'Add custom sitemap URLs', 'Inspect live /sitemap.xml'],
        icon: Map,
    },
    {
        num: '06',
        slug: 'analytics',
        title: 'Analytics',
        summary: 'Measure how often shoppers click through to Amazon and review individual redirect click events.',
        tasks: ['Monitor total Amazon clicks', 'View 14-day trend chart', 'Browse click event logs'],
        icon: BarChart3,
    },
    {
        num: '07',
        slug: 'marketplace-sync',
        title: 'Marketplace Sync',
        summary: 'Manage Amazon Seller Central auto-syncing, reveal/update secret API keys with the Eye icon, and inspect sync logs.',
        tasks: ['Show/hide stored secrets', 'Configure schedule & status', 'Test connection & run Sync Now'],
        icon: RefreshCw,
    },
    {
        num: '08',
        slug: 'media-storage',
        title: 'Media Storage',
        summary: 'Upload local images once and copy their URL paths into products, categories, or SEO pages.',
        tasks: ['Upload local photos', 'Copy image URL paths', 'Delete unused assets'],
        icon: HardDrive,
    },
    {
        num: '09',
        slug: 'settings',
        title: 'Settings',
        summary: 'Edit brand info, announcement bar, Homepage Hero copy and buttons, footer links, global SEO, and robots.txt.',
        tasks: ['Update header & brand details', 'Edit Homepage Hero with preview', 'Save footer, SEO & crawler rules'],
        icon: Settings,
    },
];

export default function UserManuals() {
    const { canManage } = usePermissions();

    return (
        <AdminLayout title="User Manuals">
            <div className="space-y-6">
                <Card className="border-primary/25 bg-white shadow-none">
                    <CardContent className="flex flex-col gap-5 p-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex items-start gap-4">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-forest text-white">
                                <BookOpen className="h-6 w-6" />
                            </div>
                            <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-2">
                                    <h2 className="font-heading text-lg font-semibold text-foreground">
                                        Complete Radiant Admin User Manual
                                    </h2>
                                    <Badge className="rounded-full bg-accent text-accent-foreground">Non-Technical Guide</Badge>
                                </div>
                                <p className="max-w-2xl text-sm text-muted-foreground">
                                    Plain-English step-by-step handbook covering all 9 Admin modules with real screen previews — ideal for
                                    team onboarding and day-to-day store management.
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-2.5 lg:shrink-0">
                            <Button asChild size="sm" className="h-10 px-4 text-sm">
                                <a href={adminRoutes.userManualGuide()} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Open Full Manual
                                </a>
                            </Button>
                            <Button asChild variant="outline" size="sm" className="h-10 px-4 text-sm">
                                <a href={adminRoutes.userManualGuidePdf()}>
                                    <Download className="mr-2 h-4 w-4" />
                                    Download Full PDF
                                </a>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {MODULE_GUIDES.map((guide) => {
                        const Icon = guide.icon;
                        return (
                            <Card key={guide.slug} className="flex h-full flex-col justify-between border-border shadow-none">
                                <CardHeader className="space-y-2.5 px-6 pt-5 pb-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                                            Module {guide.num}
                                        </span>
                                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-canvas text-primary">
                                            <Icon className="h-4 w-4" />
                                        </div>
                                    </div>
                                    <div>
                                        <CardTitle className="font-heading text-base font-semibold">{guide.title}</CardTitle>
                                        <CardDescription className="mt-1 text-xs leading-relaxed">{guide.summary}</CardDescription>
                                    </div>
                                </CardHeader>

                                <CardContent className="flex flex-1 flex-col justify-between gap-4 px-6 pb-5">
                                    <ul className="space-y-1.5 text-xs text-muted-foreground">
                                        {guide.tasks.map((task) => (
                                            <li key={task} className="flex items-center gap-2">
                                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                                                <span>{task}</span>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="grid grid-cols-2 gap-2 border-t border-border pt-3.5">
                                        <Button asChild variant="outline" size="sm" className="h-9 text-xs">
                                            <a href={adminRoutes.moduleManualGuide(guide.slug)} target="_blank" rel="noopener noreferrer">
                                                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                                Open
                                            </a>
                                        </Button>
                                        <Button asChild size="sm" className="h-9 text-xs">
                                            <a href={adminRoutes.moduleManualGuidePdf(guide.slug)}>
                                                <Download className="mr-1.5 h-3.5 w-3.5" />
                                                PDF
                                            </a>
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <Card className="border-border shadow-none">
                    <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="font-heading text-sm font-semibold text-foreground">
                                Product Sync Decision Logic (IF / ELSE Reference)
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Complete breakdown of every schedule, stock/availability, duplicate-matching, category sync, and auto-draft condition.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:shrink-0">
                            <Button asChild variant="outline" size="sm" className="h-9 text-xs">
                                <a href={adminRoutes.productSyncLogicGuide()} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                    Open Logic Guide
                                </a>
                            </Button>
                            <Button asChild size="sm" className="h-9 text-xs">
                                <a href={adminRoutes.productSyncLogicGuidePdf()}>
                                    <Download className="mr-1.5 h-3.5 w-3.5" />
                                    Download Logic PDF
                                </a>
                            </Button>
                        </div>
                    </CardContent>
                </Card>

                {canManage ? (
                    <Card className="border-border shadow-none">
                        <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <p className="font-heading text-sm font-semibold text-foreground">Technical Setup: Amazon SP-API Keys Guide</p>
                                <p className="text-xs text-muted-foreground">
                                    Need to generate fresh Production keys in Seller Central? Open the dedicated Amazon Production Setup Guide.
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-2 sm:shrink-0">
                                <Button asChild variant="outline" size="sm" className="h-9 text-xs">
                                    <a href={adminRoutes.amazonSyncGuide()} target="_blank" rel="noopener noreferrer">
                                        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                        Open Amazon Guide
                                    </a>
                                </Button>
                                <Button asChild variant="outline" size="sm" className="h-9 text-xs">
                                    <a href={adminRoutes.amazonSyncGuidePdf()}>
                                        <Download className="mr-1.5 h-3.5 w-3.5" />
                                        Amazon PDF
                                    </a>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                ) : null}
            </div>
        </AdminLayout>
    );
}
