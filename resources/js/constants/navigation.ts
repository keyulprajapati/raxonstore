import {
    Activity,
    BarChart3,
    BookOpen,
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

export interface AdminNavItem {
    title: string;
    href: string;
    icon: LucideIcon;
    badgeKey?: 'products';
}

export interface AdminNavGroup {
    label: string;
    items: AdminNavItem[];
}

export const ADMIN_NAV_GROUPS: AdminNavGroup[] = [
    {
        label: 'Overview',
        items: [
            { title: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
            { title: 'Products', href: '/admin/products', icon: Package, badgeKey: 'products' },
            { title: 'Categories', href: '/admin/categories', icon: FolderTree },
        ],
    },
    {
        label: 'SEO & Growth',
        items: [
            { title: 'SEO Manager', href: '/admin/seo', icon: Globe },
            { title: 'Sitemaps', href: '/admin/sitemaps', icon: Map },
            { title: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
        ],
    },
    {
        label: 'System',
        items: [
            { title: 'Marketplace Sync', href: '/admin/marketplace-sync', icon: RefreshCw },
            { title: 'Queue & Job Logs', href: '/admin/jobs', icon: Activity },
            { title: 'Media Storage', href: '/admin/media', icon: HardDrive },
            { title: 'Settings', href: '/admin/settings', icon: Settings },
            { title: 'User Manuals', href: '/admin/manuals', icon: BookOpen },
        ],
    },
];
