import type { InertiaFormProps } from '@inertiajs/react';
import { MediaSelect } from '@/components/admin/media-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { SITEMAP_CHANGE_FREQS } from '@/constants/seo';
import type { MediaSelectOption } from '@/types';
import type { ProductEditorValues } from '../types';

interface ProductSeoCardProps {
    form: InertiaFormProps<ProductEditorValues>;
    assets: MediaSelectOption[];
}

export function ProductSeoCard({ form, assets }: ProductSeoCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Dynamic SEO &amp; XML Sitemap Configuration</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="seo_title" className="text-xs">
                            Meta Title (SEO Title)
                        </Label>
                        <span className="text-[11px] tabular-nums text-muted-foreground">{(form.data.seo_title || '').length}/160</span>
                    </div>
                    <Input
                        id="seo_title"
                        className="h-8 text-xs"
                        placeholder="Custom <title> for search engines..."
                        value={form.data.seo_title}
                        onChange={(e) => form.setData('seo_title', e.target.value)}
                    />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="seo_description" className="text-xs">
                            Meta Description
                        </Label>
                        <span className="text-[11px] tabular-nums text-muted-foreground">{(form.data.seo_description || '').length}/320</span>
                    </div>
                    <Textarea
                        id="seo_description"
                        rows={2}
                        className="text-xs"
                        placeholder="Compelling meta description for Google search snippets..."
                        value={form.data.seo_description}
                        onChange={(e) => form.setData('seo_description', e.target.value)}
                    />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="seo_keywords" className="text-xs">
                        SEO Keywords (comma-separated)
                    </Label>
                    <Input
                        id="seo_keywords"
                        className="h-8 text-xs"
                        placeholder="laptop table, bed table, radiant"
                        value={form.data.seo_keywords}
                        onChange={(e) => form.setData('seo_keywords', e.target.value)}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs">OG Social Image (Optional)</Label>
                    <MediaSelect
                        value={form.data.og_image || ''}
                        onChange={(url) => form.setData('og_image', url)}
                        options={assets}
                        allowEmpty
                        emptyLabel="Use Thumbnail (Default)"
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="canonical_url" className="text-xs">
                        Canonical URL Override (Optional)
                    </Label>
                    <Input
                        id="canonical_url"
                        className="h-8 text-xs"
                        placeholder="https://..."
                        value={form.data.canonical_url}
                        onChange={(e) => form.setData('canonical_url', e.target.value)}
                    />
                </div>

                <div className="flex items-center justify-between rounded-md border border-border bg-canvas px-3 py-2">
                    <div>
                        <p className="text-xs font-medium">Include in /sitemap.xml</p>
                        <p className="text-[11px] text-muted-foreground">Auto-listed when Active</p>
                    </div>
                    <Switch checked={Boolean(form.data.include_in_sitemap)} onCheckedChange={(checked) => form.setData('include_in_sitemap', checked)} />
                </div>

                <div className="flex items-center justify-between rounded-md border border-border bg-canvas px-3 py-2">
                    <div>
                        <p className="text-xs font-medium">NoIndex (Hide from Search)</p>
                        <p className="text-[11px] text-muted-foreground">Adds robots noindex tag</p>
                    </div>
                    <Switch checked={Boolean(form.data.no_index)} onCheckedChange={(checked) => form.setData('no_index', checked)} />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="sitemap_priority" className="text-xs">
                        Sitemap Priority (0.0 – 1.0)
                    </Label>
                    <Input
                        id="sitemap_priority"
                        type="number"
                        step="0.1"
                        min="0"
                        max="1"
                        className="h-8 text-xs tabular-nums"
                        value={form.data.sitemap_priority}
                        onChange={(e) => form.setData('sitemap_priority', Number(e.target.value))}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs">Sitemap Change Frequency</Label>
                    <Select value={form.data.sitemap_change_freq || 'weekly'} onValueChange={(val) => form.setData('sitemap_change_freq', val)}>
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {SITEMAP_CHANGE_FREQS.map((freq) => (
                                <SelectItem key={freq} value={freq}>
                                    {freq}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </CardContent>
        </Card>
    );
}
