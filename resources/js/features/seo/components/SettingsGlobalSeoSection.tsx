import type { InertiaFormProps } from '@inertiajs/react';
import { Globe } from 'lucide-react';
import { MediaSelect } from '@/components/admin/media-select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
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
    const titleTemplatePreview = (form.data.title_template || `%s | ${brandNamePreview}`).replace('%s', 'Wall Hooks');

    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-6 py-5">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-accent text-primary">
                        <Globe className="h-4 w-4" />
                    </span>
                    <div className="space-y-1">
                        <CardTitle className="font-heading text-base font-semibold">Global SEO &amp; Social Defaults</CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                            Configure your canonical domain, fallback search metadata, and default OpenGraph sharing image.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-5 p-6">
                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="site_url" className="text-sm font-medium">
                            Canonical Site Base URL *
                        </Label>
                        <Input
                            id="site_url"
                            className="h-10 font-mono text-sm"
                            placeholder="https://radiant.in"
                            value={form.data.site_url}
                            onChange={(e) => form.setData('site_url', e.target.value)}
                        />
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                            <Label htmlFor="title_template" className="text-sm font-medium">
                                Title Template *
                            </Label>
                            <span className="truncate text-xs text-muted-foreground">Ex: {titleTemplatePreview}</span>
                        </div>
                        <Input
                            id="title_template"
                            className="h-10 text-sm"
                            placeholder="%s | Radiant"
                            value={form.data.title_template}
                            onChange={(e) => form.setData('title_template', e.target.value)}
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="default_seo_title" className="text-sm font-medium">
                            Default SEO Title *
                        </Label>
                        <span className={`text-xs font-medium tabular-nums ${defaultSeoTitleLen > 65 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                            {defaultSeoTitleLen} / 60 chars
                        </span>
                    </div>
                    <Input
                        id="default_seo_title"
                        className="h-10 text-sm"
                        value={form.data.default_seo_title}
                        onChange={(e) => form.setData('default_seo_title', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                        <Label htmlFor="default_seo_description" className="text-sm font-medium">
                            Default Meta Description *
                        </Label>
                        <span className={`text-xs font-medium tabular-nums ${defaultSeoDescLen > 160 ? 'text-[#8A5A00]' : 'text-[#157A4A]'}`}>
                            {defaultSeoDescLen} / 160 chars
                        </span>
                    </div>
                    <Textarea
                        id="default_seo_description"
                        rows={3}
                        className="text-sm leading-relaxed"
                        value={form.data.default_seo_description}
                        onChange={(e) => form.setData('default_seo_description', e.target.value)}
                    />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label className="text-sm font-medium">Default OG Image (Local Media)</Label>
                        <MediaSelect
                            value={form.data.default_og_image || ''}
                            onChange={(url) => form.setData('default_og_image', url)}
                            options={mediaAssets}
                            placeholder="Select default OG image"
                            className="h-10 px-3 text-sm"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="twitter_handle" className="text-sm font-medium">
                            Twitter / X Handle
                        </Label>
                        <Input
                            id="twitter_handle"
                            className="h-10 text-sm"
                            placeholder="@radiantliving"
                            value={form.data.twitter_handle}
                            onChange={(e) => form.setData('twitter_handle', e.target.value)}
                        />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
