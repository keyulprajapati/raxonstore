import type { InertiaFormProps } from '@inertiajs/react';
import { MediaSelect } from '@/components/admin/media-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { MediaSelectOption } from '@/types';
import type { SiteSettingsFormValues } from '../types';

interface SettingsGlobalSeoSectionProps {
    form: InertiaFormProps<SiteSettingsFormValues>;
    mediaAssets: MediaSelectOption[];
}

export function SettingsGlobalSeoSection({ form, mediaAssets }: SettingsGlobalSeoSectionProps) {
    const defaultSeoTitleLen = (form.data.default_seo_title || '').trim().length;
    const defaultSeoDescLen = (form.data.default_seo_description || '').trim().length;
    const brandNamePreview = form.data.brand_name?.trim() || 'Radiant';
    const titleTemplatePreview = (form.data.title_template || `%s | ${brandNamePreview}`).replace('%s', 'Laptop Table');

    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Global SEO &amp; OpenGraph Defaults</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                        <Label className="text-xs">Canonical Site Base URL *</Label>
                        <Input className="h-8 font-mono text-xs" placeholder="https://radiant.in" value={form.data.site_url} onChange={(e) => form.setData('site_url', e.target.value)} />
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                            <Label className="text-xs">Title Template *</Label>
                            <span className="truncate text-[10px] text-muted-foreground">Ex: {titleTemplatePreview}</span>
                        </div>
                        <Input className="h-8 text-xs" placeholder="%s | Radiant" value={form.data.title_template} onChange={(e) => form.setData('title_template', e.target.value)} />
                    </div>
                </div>

                <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                        <Label className="text-xs">Default SEO Title *</Label>
                        <span className={`text-[10px] font-medium tabular-nums ${defaultSeoTitleLen > 65 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                            {defaultSeoTitleLen} / 60 chars
                        </span>
                    </div>
                    <Input className="h-8 text-xs" value={form.data.default_seo_title} onChange={(e) => form.setData('default_seo_title', e.target.value)} />
                </div>

                <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                        <Label className="text-xs">Default Meta Description *</Label>
                        <span className={`text-[10px] font-medium tabular-nums ${defaultSeoDescLen > 160 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                            {defaultSeoDescLen} / 160 chars
                        </span>
                    </div>
                    <Textarea rows={3} className="text-xs" value={form.data.default_seo_description} onChange={(e) => form.setData('default_seo_description', e.target.value)} />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1">
                        <Label className="text-xs">Default OG Image (Local Media)</Label>
                        <MediaSelect value={form.data.default_og_image || ''} onChange={(url) => form.setData('default_og_image', url)} options={mediaAssets} placeholder="Select default OG image" />
                    </div>
                    <div className="space-y-1">
                        <Label className="text-xs">Twitter / X Handle</Label>
                        <Input className="h-8 text-xs" placeholder="@radiantliving" value={form.data.twitter_handle} onChange={(e) => form.setData('twitter_handle', e.target.value)} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
