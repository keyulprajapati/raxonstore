import { router } from '@inertiajs/react';
import { Map, Plus } from 'lucide-react';
import {
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/components/ui/command';
import { ADMIN_NAV_GROUPS } from '@/constants/navigation';
import { adminRoutes, storefrontRoutes } from '@/lib/routes';

interface AdminCommandPaletteProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function AdminCommandPalette({ open, onOpenChange }: AdminCommandPaletteProps) {
    const navigateTo = (href: string) => {
        onOpenChange(false);
        router.visit(href);
    };

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange}>
            <CommandInput placeholder="Jump to admin section or action..." />
            <CommandList>
                <CommandEmpty>No matching admin routes.</CommandEmpty>
                <CommandGroup heading="Navigation">
                    {ADMIN_NAV_GROUPS.flatMap((group) => group.items).map((item) => (
                        <CommandItem key={item.href} onSelect={() => navigateTo(item.href)}>
                            <item.icon className="mr-2 h-4 w-4" />
                            <span>{item.title}</span>
                        </CommandItem>
                    ))}
                </CommandGroup>
                <CommandGroup heading="Quick Actions">
                    <CommandItem onSelect={() => navigateTo(adminRoutes.productCreate())}>
                        <Plus className="mr-2 h-4 w-4" />
                        <span>Create New Product</span>
                    </CommandItem>
                    <CommandItem
                        onSelect={() => {
                            onOpenChange(false);
                            window.open(storefrontRoutes.sitemapXml(), '_blank');
                        }}
                    >
                        <Map className="mr-2 h-4 w-4" />
                        <span>Open Live /sitemap.xml</span>
                    </CommandItem>
                </CommandGroup>
            </CommandList>
        </CommandDialog>
    );
}
