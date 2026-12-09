import type { InertiaFormProps } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { RouteSelect } from '@/components/admin/route-select';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { SITEMAP_CHANGE_FREQS } from '@/constants/seo';
import type { StorefrontRouteOption } from '@/types';

import type { CustomEntryFormValues } from '../types';

interface SitemapCustomUrlFormCardProps {
    form: InertiaFormProps<CustomEntryFormValues>;
    availableRoutes: StorefrontRouteOption[];
    selectedPresetPath: string;
    onPresetPathChange: (val: string | null) => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function SitemapCustomUrlFormCard({
    form,
    availableRoutes,
    selectedPresetPath,
    onPresetPathChange,
    onSubmit,
}: SitemapCustomUrlFormCardProps) {
    return (
        <Card className="border-border shadow-none lg:col-span-4">
            <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">Add Custom Sitemap URL</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Path *</Label>
                        <RouteSelect
                            value={form.data.path}
                            options={availableRoutes}
                            isCustomSelected={selectedPresetPath === '__custom__'}
                            allowCustom
                            className="h-10 px-3 text-sm"
                            onSelectCustom={() => onPresetPathChange('__custom__')}
                            onChange={(path) => onPresetPathChange(path)}
                        />

                        {selectedPresetPath === '__custom__' ? (
                            <Input
                                value={form.data.path}
                                onChange={(e) => form.setData('path', e.target.value)}
                                required
                                placeholder="/custom-landing-page"
                                className="h-10 font-mono text-sm"
                            />
                        ) : null}
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Label</Label>
                        <Input
                            value={form.data.label}
                            onChange={(e) => form.setData('label', e.target.value)}
                            placeholder="Laptop Tables Collection"
                            className="h-10 text-sm"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-sm font-medium">Priority</Label>
                            <Input
                                type="number"
                                step="0.1"
                                min="0"
                                max="1"
                                value={form.data.priority}
                                onChange={(e) => form.setData('priority', Number(e.target.value))}
                                className="h-10 text-sm tabular-nums"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <Label className="text-sm font-medium">Frequency</Label>
                            <Select value={form.data.change_freq} onValueChange={(val) => val && form.setData('change_freq', val)}>
                                <SelectTrigger className="h-10 text-sm">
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
                    </div>

                    <Button type="submit" disabled={form.processing || !form.data.path.trim()} size="sm" className="h-8 w-full text-xs">
                        <Plus className="mr-1.5 h-3.5 w-3.5" />
                        Add URL to Sitemap
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
