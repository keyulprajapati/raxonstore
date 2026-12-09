import type { InertiaFormProps } from '@inertiajs/react';
import { Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { SiteSettingsFormValues } from '../types';

export function SettingsRobotsSection({ form }: { form: InertiaFormProps<SiteSettingsFormValues> }) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-6 py-5">
                <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-accent text-primary">
                        <Bot className="h-4 w-4" />
                    </span>
                    <div className="space-y-1">
                        <CardTitle className="font-heading text-base font-semibold">Crawler Access &amp; /robots.txt Rules</CardTitle>
                        <CardDescription className="text-xs leading-relaxed">
                            Control search engine indexing access and disallowed routes served dynamically at /robots.txt.
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="space-y-5 p-6">
                <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-canvas px-4 py-3.5">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-foreground">Allow Search Crawling (/robots.txt)</p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            When enabled, allows search engines to index public pages while disallowing private routes listed below.
                        </p>
                    </div>
                    <Switch checked={Boolean(form.data.robots_allow_all)} onCheckedChange={(val) => form.setData('robots_allow_all', val)} />
                </div>

                <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <Label htmlFor="robots_disallow_paths" className="text-sm font-medium">
                            Disallowed Paths (one per line)
                        </Label>
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs"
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
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="h-8 px-3 text-xs"
                                onClick={() => form.setData('robots_disallow_paths', '')}
                            >
                                Clear Paths
                            </Button>
                        </div>
                    </div>

                    <Textarea
                        id="robots_disallow_paths"
                        rows={5}
                        placeholder={'/admin\n/api'}
                        className="font-mono text-sm leading-relaxed"
                        disabled={!form.data.robots_allow_all}
                        value={form.data.robots_disallow_paths}
                        onChange={(e) => form.setData('robots_disallow_paths', e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                        Sitemap URL is automatically appended from your Canonical Site Base URL.
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
