import { Bot, Globe, LayoutTemplate, PanelBottom, PanelTop, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    SettingsFooterSection,
    SettingsGlobalSeoSection,
    SettingsHeaderSection,
    SettingsHeroSection,
    SettingsRobotsSection,
    SiteSettingsLivePreview,
    useSiteSettingsForm,
    type SettingsSectionKey,
    type SiteSettingsFormValues,
} from '@/features/seo';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { MediaSelectOption, StorefrontRouteOption } from '@/types';

export default function Settings({
    initialValues,
    mediaAssets,
    availableRoutes,
}: {
    initialValues: SiteSettingsFormValues;
    mediaAssets: MediaSelectOption[];
    availableRoutes: StorefrontRouteOption[];
}) {
    const { activeTab, setActiveTab, form, submit } = useSiteSettingsForm(initialValues);

    return (
        <AdminLayout title="Site & Robots Settings">
            <form onSubmit={submit} className="space-y-4">
                <div className="grid items-start gap-4 xl:grid-cols-12">
                    <div className="xl:col-span-7">
                        <Tabs value={activeTab} onValueChange={(val) => setActiveTab(val as SettingsSectionKey)} className="space-y-4">
                            <div className="space-y-2.5 rounded-lg border border-border bg-white p-3.5">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-2">
                                        <span className="font-heading text-xs font-semibold uppercase tracking-wider text-foreground">
                                            Storefront Layout &amp; SEO
                                        </span>
                                        <span className="hidden rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground sm:inline-block">
                                            Top → Bottom
                                        </span>
                                    </div>

                                    <Button type="submit" disabled={form.processing} size="sm" className="h-8 shrink-0 text-xs">
                                        <Save className="mr-1.5 h-3.5 w-3.5" />
                                        {form.processing ? 'Saving...' : 'Save Settings'}
                                    </Button>
                                </div>

                                <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-md border border-border bg-canvas p-1">
                                    <TabsTrigger value="header" className="h-7 flex-none px-2.5 text-xs">
                                        <PanelTop className="mr-1.5 h-3.5 w-3.5" />
                                        1. Header
                                    </TabsTrigger>
                                    <TabsTrigger value="hero" className="h-7 flex-none px-2.5 text-xs">
                                        <LayoutTemplate className="mr-1.5 h-3.5 w-3.5" />
                                        2. Hero
                                    </TabsTrigger>
                                    <TabsTrigger value="footer" className="h-7 flex-none px-2.5 text-xs">
                                        <PanelBottom className="mr-1.5 h-3.5 w-3.5" />
                                        3. Footer
                                    </TabsTrigger>
                                    <span aria-hidden="true" className="mx-1 hidden h-4 w-px bg-border sm:inline-block" />
                                    <TabsTrigger value="seo" className="h-7 flex-none px-2.5 text-xs">
                                        <Globe className="mr-1.5 h-3.5 w-3.5" />
                                        Global SEO
                                    </TabsTrigger>
                                    <TabsTrigger value="robots" className="h-7 flex-none px-2.5 text-xs">
                                        <Bot className="mr-1.5 h-3.5 w-3.5" />
                                        Robots.txt
                                    </TabsTrigger>
                                </TabsList>
                            </div>

                            <TabsContent value="header">
                                <SettingsHeaderSection form={form} availableRoutes={availableRoutes} />
                            </TabsContent>
                            <TabsContent value="hero">
                                <SettingsHeroSection form={form} mediaAssets={mediaAssets} availableRoutes={availableRoutes} />
                            </TabsContent>
                            <TabsContent value="footer">
                                <SettingsFooterSection form={form} availableRoutes={availableRoutes} />
                            </TabsContent>
                            <TabsContent value="seo">
                                <SettingsGlobalSeoSection form={form} mediaAssets={mediaAssets} />
                            </TabsContent>
                            <TabsContent value="robots">
                                <SettingsRobotsSection form={form} />
                            </TabsContent>
                        </Tabs>
                    </div>

                    <div className="xl:sticky xl:top-20 xl:col-span-5">
                        <SiteSettingsLivePreview values={form.data} activeSection={activeTab} />
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
