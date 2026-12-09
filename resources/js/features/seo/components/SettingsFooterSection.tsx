import type { InertiaFormProps } from '@inertiajs/react';
import { PanelBottom } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
            <CardHeader className="border-b border-border px-6 py-5">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-accent text-primary">
                        <PanelBottom className="h-4 w-4" />
                    </span>
                    <div className="space-y-1">
                        <CardTitle className="font-heading text-base font-semibold">Footer, Contact &amp; Links</CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                            Manage support email, footer copy, Amazon store link, and footer navigation columns.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="contact_email" className="text-sm font-medium">
                        Support Contact Email *
                    </Label>
                    <Input
                        id="contact_email"
                        className="h-10 text-sm"
                        placeholder="support@radiant.in"
                        value={form.data.contact_email}
                        onChange={(e) => form.setData('contact_email', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="amazon_store_url" className="text-sm font-medium">
                        Amazon Storefront URL
                    </Label>
                    <Input
                        id="amazon_store_url"
                        className="h-10 text-sm"
                        placeholder="https://www.amazon.in/stores/..."
                        value={form.data.amazon_store_url}
                        onChange={(e) => form.setData('amazon_store_url', e.target.value)}
                    />
                </div>

                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="footer_text" className="text-sm font-medium">
                        Footer Description
                    </Label>
                    <Textarea
                        id="footer_text"
                        rows={2}
                        className="text-sm leading-relaxed"
                        value={form.data.footer_text}
                        onChange={(e) => form.setData('footer_text', e.target.value)}
                    />
                </div>

                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="footer_notice" className="text-sm font-medium">
                        Bottom Marketplace Notice
                    </Label>
                    <Input
                        id="footer_notice"
                        className="h-10 text-sm"
                        placeholder="Direct marketplace redirect storefront — purchases complete on Amazon."
                        value={form.data.footer_notice}
                        onChange={(e) => form.setData('footer_notice', e.target.value)}
                    />
                </div>

                <NavLinksEditor
                    title="Shop Column Links"
                    description="Manage page titles and destinations shown under the Shop footer column."
                    fieldName="footer_catalog_links"
                    items={form.data.footer_catalog_links}
                    onChange={(next) => form.setData('footer_catalog_links', next)}
                    availableRoutes={availableRoutes}
                    defaultHref="/products"
                />

                <NavLinksEditor
                    title="Quick Links Column"
                    description="Manage links under the Quick Links footer column (routes, mailto, or external URLs)."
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
