import type { InertiaFormProps } from '@inertiajs/react';
import { Save } from 'lucide-react';
import { MediaSelect } from '@/components/admin/media-select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { MediaSelectOption } from '@/types';
import type { PageSeoRow } from '../types';

interface SeoPageEditorCardProps {
    form: InertiaFormProps<PageSeoRow & { structured_data_json: string }>;
    cleanBaseUrl: string;
    mediaAssets: MediaSelectOption[];
    onSubmit: (event: React.FormEvent) => void;
}

export function SeoPageEditorCard({ form, cleanBaseUrl, mediaAssets, onSubmit }: SeoPageEditorCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">Edit SEO &amp; Hero Content — {form.data.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                <form onSubmit={onSubmit} className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-1 sm:col-span-2">
                        <div className="flex justify-between">
                            <Label className="text-xs">SEO Title *</Label>
                            <span className="text-[11px] tabular-nums text-muted-foreground">{form.data.seo_title.length}/160</span>
                        </div>
                        <Input value={form.data.seo_title} onChange={(e) => form.setData('seo_title', e.target.value)} className="h-8 text-xs" />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                        <div className="flex justify-between">
                            <Label className="text-xs">Meta Description *</Label>
                            <span className="text-[11px] tabular-nums text-muted-foreground">{form.data.seo_description.length}/320</span>
                        </div>
                        <Textarea rows={2} value={form.data.seo_description} onChange={(e) => form.setData('seo_description', e.target.value)} className="text-xs" />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                        <Label className="text-xs">Keywords (comma-separated)</Label>
                        <Input value={form.data.seo_keywords} onChange={(e) => form.setData('seo_keywords', e.target.value)} className="h-8 text-xs" />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs">OpenGraph Title</Label>
                        <Input value={form.data.og_title} onChange={(e) => form.setData('og_title', e.target.value)} className="h-8 text-xs" />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs">OpenGraph Image (Local Media)</Label>
                        <MediaSelect
                            value={form.data.og_image}
                            onChange={(url) => form.setData('og_image', url)}
                            options={mediaAssets}
                            allowEmpty
                            emptyLabel="Use Global Default OG Image"
                        />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                        <Label className="text-xs">Canonical URL Override</Label>
                        <Input
                            value={form.data.canonical_url}
                            onChange={(e) => form.setData('canonical_url', e.target.value)}
                            placeholder={`${cleanBaseUrl}${form.data.path}`}
                            className="h-8 text-xs"
                        />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                        <Label className="text-sm font-medium">Dynamic Page Headline</Label>
                        <Input value={form.data.hero_headline} onChange={(e) => form.setData('hero_headline', e.target.value)} className="h-10 text-sm" />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                        <Label className="text-sm font-medium">Dynamic Page Intro Copy</Label>
                        <Textarea rows={2} value={form.data.hero_body} onChange={(e) => form.setData('hero_body', e.target.value)} className="text-sm" />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3">
                        <span className="text-sm font-medium">Robots NoIndex</span>
                        <Switch checked={form.data.no_index} onCheckedChange={(val) => form.setData('no_index', val)} />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3">
                        <span className="text-sm font-medium">Robots NoFollow</span>
                        <Switch checked={form.data.no_follow} onCheckedChange={(val) => form.setData('no_follow', val)} />
                    </div>

                    <div className="flex justify-end sm:col-span-2">
                        <Button type="submit" disabled={form.processing} className="h-10 px-5 text-sm">
                            <Save className="mr-1.5 h-4 w-4" />
                            {form.processing ? 'Saving...' : 'Save SEO Settings'}
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}
