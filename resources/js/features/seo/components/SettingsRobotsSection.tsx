import type { InertiaFormProps } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { SiteSettingsFormValues } from '../types';

export function SettingsRobotsSection({ form }: { form: InertiaFormProps<SiteSettingsFormValues> }) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Crawler Access &amp; /robots.txt Rules</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="flex items-center justify-between gap-4 rounded-md border border-border bg-canvas px-3.5 py-3">
                    <div>
                        <p className="text-xs font-medium text-foreground">Allow Search Crawling (/robots.txt)</p>
                        <p className="text-[11px] text-muted-foreground">
                            When enabled, allows search engines to index public pages while disallowing private admin routes below.
                        </p>
                    </div>
                    <Switch checked={Boolean(form.data.robots_allow_all)} onCheckedChange={(val) => form.setData('robots_allow_all', val)} />
                </div>

                <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label className="text-xs">Robots Disallow Paths (one route per line)</Label>
                        <div className="flex items-center gap-1.5">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-6 px-2 text-[10px]"
                                onClick={() => {
                                    form.setData((prev) => ({
                                        ...prev,
                                        robots_allow_all: true,
                                        robots_disallow_paths: '/admin\n/api',
                                    }));
                                }}
                            >
                                Recommended Preset
                            </Button>
                            <Button type="button" variant="outline" size="sm" className="h-6 px-2 text-[10px]" onClick={() => form.setData('robots_disallow_paths', '')}>
                                Clear Paths
                            </Button>
                        </div>
                    </div>

                    <Textarea
                        rows={5}
                        placeholder={'/admin\n/api'}
                        className="font-mono text-xs"
                        disabled={!form.data.robots_allow_all}
                        value={form.data.robots_disallow_paths}
                        onChange={(e) => form.setData('robots_disallow_paths', e.target.value)}
                    />
                    <p className="text-[11px] text-muted-foreground">
                        Sitemap URL is automatically appended from your Canonical Site Base URL. Preview the live output on the right panel.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
