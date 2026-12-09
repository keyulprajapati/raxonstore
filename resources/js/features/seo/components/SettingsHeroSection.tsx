import { Link, type InertiaFormProps } from '@inertiajs/react';
import { ArrowUpRight, LayoutTemplate, Sparkles } from 'lucide-react';
import { RouteSelect } from '@/components/admin/route-select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { adminRoutes } from '@/lib/routes';
import type { StorefrontRouteOption } from '@/types';
import type { SiteSettingsFormValues } from '../types';

interface SettingsHeroSectionProps {
    form: InertiaFormProps<SiteSettingsFormValues>;
    availableRoutes: StorefrontRouteOption[];
    activeCategoriesCount?: number;
    activeProductsCount?: number;
}

export function SettingsHeroSection({
    form,
    availableRoutes,
    activeCategoriesCount = 0,
    activeProductsCount = 0,
}: SettingsHeroSectionProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-6 py-5">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-accent text-primary">
                        <LayoutTemplate className="h-4 w-4" />
                    </span>
                    <div className="space-y-1">
                        <CardTitle className="font-heading text-base font-semibold">Homepage Hero Section</CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                            Edit the main hero headline, supporting copy, and action buttons displayed at the top of the homepage.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="grid gap-5 p-6 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="hero_title" className="text-sm font-medium">
                        Hero Headline *
                    </Label>
                    <Input
                        id="hero_title"
                        className="h-10 text-sm"
                        placeholder="Thoughtful | Study Tables & | Home Essentials"
                        value={form.data.hero_title}
                        onChange={(e) => form.setData('hero_title', e.target.value)}
                    />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                        Use <code className="rounded bg-canvas px-1.5 py-0.5 font-mono text-[11px]">|</code> to manually split into stacked
                        uppercase lines (max 3). Saving automatically updates the Homepage SEO headline.
                    </p>
                </div>

                <div className="space-y-2 sm:col-span-2">
                    <Label htmlFor="hero_subtitle" className="text-sm font-medium">
                        Hero Subtitle
                    </Label>
                    <Textarea
                        id="hero_subtitle"
                        rows={3}
                        className="text-sm leading-relaxed"
                        value={form.data.hero_subtitle}
                        onChange={(e) => form.setData('hero_subtitle', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="hero_primary_cta_label" className="text-sm font-medium">
                        Primary Button Label *
                    </Label>
                    <Input
                        id="hero_primary_cta_label"
                        className="h-10 text-sm"
                        placeholder="Browse Collection"
                        value={form.data.hero_primary_cta_label}
                        onChange={(e) => form.setData('hero_primary_cta_label', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label className="text-sm font-medium">Primary Button Destination *</Label>
                    <RouteSelect
                        value={form.data.hero_primary_cta_href || '/products'}
                        options={availableRoutes}
                        className="h-10 px-3 text-sm"
                        onChange={(path) => form.setData('hero_primary_cta_href', path)}
                    />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="hero_secondary_cta_label" className="text-sm font-medium">
                        Secondary Button Label
                    </Label>
                    <Input
                        id="hero_secondary_cta_label"
                        className="h-10 text-sm"
                        placeholder="About Radiant"
                        value={form.data.hero_secondary_cta_label}
                        onChange={(e) => form.setData('hero_secondary_cta_label', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label className="text-sm font-medium">Secondary Button Destination</Label>
                    <RouteSelect
                        value={form.data.hero_secondary_cta_href || ''}
                        options={availableRoutes}
                        allowEmpty
                        emptyLabel="Hidden (No secondary CTA)"
                        className="h-10 px-3 text-sm"
                        onChange={(path) => form.setData('hero_secondary_cta_href', path)}
                    />
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/20 bg-accent/45 p-4 sm:col-span-2 sm:flex-row sm:items-center">
                    <div className="flex items-start gap-3">
                        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                        <div className="space-y-1 text-xs leading-relaxed">
                            <p className="font-semibold text-foreground">Live Hero Showcase Deck (Auto-Populated)</p>
                            <p className="text-muted-foreground">
                                The right-side stacked carousel and 6 category tabs automatically display the top active categories with products (
                                {activeCategoriesCount} active categories · {activeProductsCount} active products on Amazon).
                            </p>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <Link
                            href={adminRoutes.categories()}
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-white px-3 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                            Categories
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <Link
                            href={adminRoutes.marketplaceSync()}
                            className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-white px-3 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                            Amazon Sync
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
