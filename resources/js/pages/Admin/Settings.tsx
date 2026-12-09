import { Bot, Globe, LayoutTemplate, PanelBottom, PanelTop, Save } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { HomeCategoryTile } from '@/components/storefront/category-tiles';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import { cn } from '@/lib/utils';
import type { MediaSelectOption, StorefrontRouteOption } from '@/types';

const SECTIONS: ReadonlyArray<{
    key: SettingsSectionKey;
    label: string;
    icon: LucideIcon;
}> = [
    { key: 'header', label: 'Header & Brand', icon: PanelTop },
    { key: 'hero', label: 'Homepage Hero', icon: LayoutTemplate },
    { key: 'footer', label: 'Footer & Links', icon: PanelBottom },
    { key: 'seo', label: 'Global SEO', icon: Globe },
    { key: 'robots', label: 'Robots.txt', icon: Bot },
];

export default function Settings({
    initialValues,
    mediaAssets,
    availableRoutes,
    heroPreviewCategories = [],
    activeProductsCount = 0,
}: {
    initialValues: SiteSettingsFormValues;
    mediaAssets: MediaSelectOption[];
    availableRoutes: StorefrontRouteOption[];
    heroPreviewCategories?: HomeCategoryTile[];
    activeProductsCount?: number;
}) {
    const { activeTab, setActiveTab, form, submit } = useSiteSettingsForm(initialValues);

    return (
        <AdminLayout title="Site & SEO Settings">
            <form onSubmit={submit} className="space-y-6">
                <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-white px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="font-heading text-base font-semibold text-foreground">
                                Storefront Configuration
                            </h2>
                            {form.isDirty ? (
                                <Badge className="rounded-full bg-[#FEF3DC] px-2.5 py-0.5 text-[11px] font-medium text-[#8A5A00]">
                                    Unsaved changes
                                </Badge>
                            ) : (
                                <Badge className="rounded-full bg-[#E8F5EE] px-2.5 py-0.5 text-[11px] font-medium text-[#157A4A]">
                                    Synced with storefront
                                </Badge>
                            )}
                        </div>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            Configure storefront branding, homepage hero copy, footer navigation, SEO defaults, and crawler rules.
                        </p>
                    </div>

                    <Button type="submit" disabled={form.processing} className="h-10 shrink-0 px-5 text-sm font-medium">
                        <Save className="mr-2 h-4 w-4" />
                        {form.processing ? 'Saving...' : 'Save Settings'}
                    </Button>
                </div>

                <nav aria-label="Settings sections" className="flex flex-wrap items-center gap-2 border-b border-border pb-3">
                    {SECTIONS.map((section) => {
                        const Icon = section.icon;
                        const active = activeTab === section.key;
                        return (
                            <button
                                key={section.key}
                                type="button"
                                onClick={() => setActiveTab(section.key)}
                                aria-current={active ? 'page' : undefined}
                                className={cn(
                                    'inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm font-medium transition-all',
                                    active
                                        ? 'bg-forest text-white shadow-xs'
                                        : 'border border-border bg-white text-muted-foreground hover:border-primary/40 hover:bg-accent/50 hover:text-foreground',
                                )}
                            >
                                <Icon className="h-4 w-4 shrink-0" />
                                <span>{section.label}</span>
                            </button>
                        );
                    })}
                </nav>

                <div className="grid items-start gap-6 xl:grid-cols-12">
                    <div className="xl:col-span-7">
                        {activeTab === 'header' ? <SettingsHeaderSection form={form} availableRoutes={availableRoutes} /> : null}
                        {activeTab === 'hero' ? (
                            <SettingsHeroSection
                                form={form}
                                availableRoutes={availableRoutes}
                                activeCategoriesCount={heroPreviewCategories.length}
                                activeProductsCount={activeProductsCount}
                            />
                        ) : null}
                        {activeTab === 'footer' ? <SettingsFooterSection form={form} availableRoutes={availableRoutes} /> : null}
                        {activeTab === 'seo' ? <SettingsGlobalSeoSection form={form} mediaAssets={mediaAssets} /> : null}
                        {activeTab === 'robots' ? <SettingsRobotsSection form={form} /> : null}
                    </div>

                    <div className="xl:sticky xl:top-20 xl:col-span-5">
                        <SiteSettingsLivePreview
                            values={form.data}
                            activeSection={activeTab}
                            heroCategories={heroPreviewCategories}
                            activeProductsCount={activeProductsCount}
                        />
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
