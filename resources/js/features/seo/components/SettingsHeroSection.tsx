import type { InertiaFormProps } from '@inertiajs/react';
import { MediaSelect } from '@/components/admin/media-select';
import { RouteSelect } from '@/components/admin/route-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { MediaSelectOption, StorefrontRouteOption } from '@/types';
import type { SiteSettingsFormValues } from '../types';

interface SettingsHeroSectionProps {
    form: InertiaFormProps<SiteSettingsFormValues>;
    mediaAssets: MediaSelectOption[];
    availableRoutes: StorefrontRouteOption[];
}

export function SettingsHeroSection({ form, mediaAssets, availableRoutes }: SettingsHeroSectionProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Homepage Hero Section</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Hero Badge</Label>
                    <Input className="h-8 text-xs" value={form.data.hero_badge} onChange={(e) => form.setData('hero_badge', e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Hero Headline *</Label>
                    <Input className="h-8 text-xs" value={form.data.hero_title} onChange={(e) => form.setData('hero_title', e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Hero Subtitle</Label>
                    <Textarea rows={2} className="text-xs" value={form.data.hero_subtitle} onChange={(e) => form.setData('hero_subtitle', e.target.value)} />
                </div>
                <div className="space-y-1 sm:col-span-2">
                    <Label className="text-xs">Hero Showcase Image</Label>
                    <MediaSelect
                        value={form.data.hero_image_url || '/images/hero-workspace.jpg'}
                        onChange={(url) => form.setData('hero_image_url', url)}
                        options={mediaAssets}
                        placeholder="Select hero visual image"
                    />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Primary CTA Label</Label>
                    <Input className="h-8 text-xs" value={form.data.hero_primary_cta_label} onChange={(e) => form.setData('hero_primary_cta_label', e.target.value)} />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Primary CTA Link</Label>
                    <RouteSelect
                        value={form.data.hero_primary_cta_href || '/products'}
                        options={availableRoutes}
                        onChange={(path) => form.setData('hero_primary_cta_href', path)}
                    />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Secondary CTA Label</Label>
                    <Input className="h-8 text-xs" value={form.data.hero_secondary_cta_label} onChange={(e) => form.setData('hero_secondary_cta_label', e.target.value)} />
                </div>
                <div className="space-y-1">
                    <Label className="text-xs">Secondary CTA Link</Label>
                    <RouteSelect
                        value={form.data.hero_secondary_cta_href || ''}
                        options={availableRoutes}
                        allowEmpty
                        emptyLabel="Hidden (No secondary CTA)"
                        onChange={(path) => form.setData('hero_secondary_cta_href', path)}
                    />
                </div>
            </CardContent>
        </Card>
    );
}
