import type { InertiaFormProps } from '@inertiajs/react';
import { Info, PanelTop } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
            <CardHeader className="border-b border-border px-6 py-5">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-accent text-primary">
                        <PanelTop className="h-4 w-4" />
                    </span>
                    <div className="space-y-1">
                        <CardTitle className="font-heading text-base font-semibold">Header &amp; Brand Identity</CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                            Customize the storefront logo label and top navigation links.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="brand_name" className="text-sm font-medium">
                        Brand Name *
                    </Label>
                    <Input
                        id="brand_name"
                        className="h-10 text-sm"
                        value={form.data.brand_name}
                        onChange={(e) => form.setData('brand_name', e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">Displayed in the header logo mark, footer, and structured data.</p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="tagline" className="text-sm font-medium">
                        Brand Tagline
                    </Label>
                    <Input
                        id="tagline"
                        className="h-10 text-sm"
                        placeholder="Thoughtful Household & Workspace Essentials"
                        value={form.data.tagline}
                        onChange={(e) => form.setData('tagline', e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">Used as internal brand positioning metadata.</p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-accent/50 p-4 sm:col-span-2">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <div className="space-y-1 text-xs leading-relaxed text-foreground">
                        <p className="font-medium">Automatic Storefront Navigation Features</p>
                        <p className="text-muted-foreground">
                            Links pointing to <code className="rounded bg-white px-1 py-0.5 font-mono text-[11px]">/products</code> automatically
                            attach the live featured products mega-menu, and the <strong>Categories</strong> mega-menu populates automatically from
                            active categories with synced products.
                        </p>
                    </div>
                </div>

                <NavLinksEditor
                    title="Top Navigation Links"
                    description="Add, rename, or reorder links displayed in the desktop header bar and mobile menu."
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
