import type { InertiaFormProps } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { StorefrontRouteOption } from '@/types';
import type { SiteSettingsFormValues } from '../types';
import { NavLinksEditor } from './NavLinksEditor';

interface SettingsFooterSectionProps {
    form: InertiaFormProps<SiteSettingsFormValues>;
    availableRoutes: StorefrontRouteOption[];
}

export function SettingsFooterSection({ form, availableRoutes }: SettingsFooterSectionProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Storefront Footer, Contact &amp; Footer Links</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                <div className="space-y-1">
                    <Label className="text-xs">Support Contact Email *</Label>
                    <Input className="h-8 text-xs" value={form.data.contact_email} onChange={(e) => form.setData('contact_email', e.target.value)} />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Brand Tagline</Label>
                    <Input className="h-8 text-xs" value={form.data.tagline} onChange={(e) => form.setData('tagline', e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Footer Description</Label>
                    <Textarea rows={2} className="text-xs" value={form.data.footer_text} onChange={(e) => form.setData('footer_text', e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Bottom Bar Marketplace Notice</Label>
                    <Input className="h-8 text-xs" value={form.data.footer_notice} onChange={(e) => form.setData('footer_notice', e.target.value)} />
                </div>

                <NavLinksEditor
                    title="Footer — Catalog & Pages Column"
                    description="Manage page titles and links under the Catalog & Pages footer column."
                    fieldName="footer_catalog_links"
                    items={form.data.footer_catalog_links}
                    onChange={(next) => form.setData('footer_catalog_links', next)}
                    availableRoutes={availableRoutes}
                    defaultHref="/products"
                />

                <NavLinksEditor
                    title="Footer — Quick Links Column"
                    description="Manage page titles, internal routes, or mailto/external links under Quick Links."
                    fieldName="footer_quick_links"
                    items={form.data.footer_quick_links}
                    onChange={(next) => form.setData('footer_quick_links', next)}
                    availableRoutes={availableRoutes}
                    defaultHref="/about"
                />
            </CardContent>
        </Card>
    );
}
