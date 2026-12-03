import type { InertiaFormProps } from '@inertiajs/react';
import { RouteSelect } from '@/components/admin/route-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { StorefrontRouteOption } from '@/types';
import type { SiteSettingsFormValues } from '../types';
import { NavLinksEditor } from './NavLinksEditor';

interface SettingsHeaderSectionProps {
    form: InertiaFormProps<SiteSettingsFormValues>;
    availableRoutes: StorefrontRouteOption[];
}

export function SettingsHeaderSection({ form, availableRoutes }: SettingsHeaderSectionProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Top Navigation Bar (Header)</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Navbar Brand Name *</Label>
                    <Input className="h-8 text-xs" value={form.data.brand_name} onChange={(e) => form.setData('brand_name', e.target.value)} />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Navbar Action Button Label</Label>
                    <Input
                        className="h-8 text-xs"
                        placeholder="Explore Catalog"
                        value={form.data.header_cta_label}
                        onChange={(e) => form.setData('header_cta_label', e.target.value)}
                    />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Navbar Action Button Link</Label>
                    <RouteSelect value={form.data.header_cta_href || '/products'} options={availableRoutes} onChange={(path) => form.setData('header_cta_href', path)} />
                </div>

                <NavLinksEditor
                    title="Navbar Navigation Links"
                    description="Add, rename, or remove links shown in the top storefront navigation bar."
                    fieldName="header_nav_links"
                    items={form.data.header_nav_links}
                    onChange={(next) => form.setData('header_nav_links', next)}
                    availableRoutes={availableRoutes}
                    defaultHref="/products"
                />
            </CardContent>
        </Card>
    );
}
