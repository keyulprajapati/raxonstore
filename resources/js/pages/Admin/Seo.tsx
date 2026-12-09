import { SeoPageEditorCard, SeoPageListCard, SeoSerpPreviewCard, useSeoPageForm, type PageSeoRow } from '@/features/seo';
import { AdminLayout } from '@/layouts/AdminLayout';
import type { MediaSelectOption } from '@/types';

export default function Seo({
    pages,
    siteUrl,
    mediaAssets,
}: {
    pages: PageSeoRow[];
    siteUrl: string;
    mediaAssets: MediaSelectOption[];
}) {
    const { form, selectPage, submit } = useSeoPageForm(pages);

    if (!pages.length) {
        return (
            <AdminLayout title="SEO Manager">
                <div className="rounded-lg border border-border bg-white p-8 text-center text-xs text-muted-foreground">No SEO page entries found.</div>
            </AdminLayout>
        );
    }

    const cleanBase = siteUrl.replace(/\/+$/, '');

    return (
        <AdminLayout title="SEO Manager">
            <div className="grid gap-6 lg:grid-cols-12">
                <SeoPageListCard pages={pages} selectedId={form.data.id} onSelect={selectPage} />

                <div className="space-y-6 lg:col-span-8">
                    <SeoSerpPreviewCard
                        cleanBaseUrl={cleanBase}
                        path={form.data.path}
                        seoTitle={form.data.seo_title}
                        seoDescription={form.data.seo_description}
                    />
                    <SeoPageEditorCard form={form} cleanBaseUrl={cleanBase} mediaAssets={mediaAssets} onSubmit={submit} />
                </div>
            </div>
        </AdminLayout>
    );
}
