import { Link, useForm } from '@inertiajs/react';
import { ArrowLeft, ExternalLink, FolderTree, Save, Sparkles, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AdminProductThumb } from '@/components/admin/admin-product-thumb';
import { MediaSelect } from '@/components/admin/media-select';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { CategoryFormValues } from '@/features/catalog';
import { deleteAdminCategory, slugifyTitle } from '@/features/catalog/services/catalogService';
import { AdminLayout } from '@/layouts/AdminLayout';
import { adminRoutes, storefrontRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { MediaSelectOption } from '@/types';

interface CategoryFormPageProps {
    mode: 'create' | 'edit';
    categoryId?: string;
    productCount?: number;
    initialValues: CategoryFormValues;
    mediaAssets: MediaSelectOption[];
    siteUrl: string;
}

const CHANGE_FREQ_OPTIONS = ['always', 'hourly', 'daily', 'weekly', 'monthly', 'yearly', 'never'] as const;

export default function Form({
    mode,
    categoryId,
    productCount = 0,
    initialValues,
    mediaAssets,
    siteUrl,
}: CategoryFormPageProps) {
    const form = useForm<CategoryFormValues>({
        name: initialValues.name ?? '',
        slug: initialValues.slug ?? '',
        description: initialValues.description ?? '',
        image_url: initialValues.image_url ?? '',
        seo_title: initialValues.seo_title ?? '',
        seo_description: initialValues.seo_description ?? '',
        include_in_sitemap: Boolean(initialValues.include_in_sitemap ?? true),
        sitemap_priority: Number(initialValues.sitemap_priority ?? 0.7),
        sitemap_change_freq: initialValues.sitemap_change_freq || 'weekly',
        sort_order: Number(initialValues.sort_order ?? 0),
        is_active: Boolean(initialValues.is_active ?? true),
    });

    const handleGenerateSlug = () => {
        if (!form.data.name.trim()) return;
        form.setData('slug', slugifyTitle(form.data.name));
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        const computedSlug = form.data.slug.trim() || slugifyTitle(form.data.name);

        form.transform((data) => ({
            ...data,
            slug: computedSlug,
            sort_order: Number(data.sort_order) || 0,
            sitemap_priority: Number(data.sitemap_priority) || 0.7,
        }));

        const options = {
            preserveScroll: true,
            onError: (errors: Record<string, string>) => {
                toast.error(Object.values(errors)[0] || 'Failed to save category');
            },
        };

        if (mode === 'edit' && categoryId) {
            form.put(adminRoutes.categoryItem(categoryId), options);
        } else {
            form.post(adminRoutes.categories(), options);
        }
    };

    const handleDelete = () => {
        if (mode !== 'edit' || !categoryId) return;
        if (!window.confirm(`Delete category "${form.data.name}"? Products inside it will become uncategorized.`)) return;
        deleteAdminCategory(categoryId);
    };

    const cleanBase = siteUrl.replace(/\/+$/, '');
    const previewSlug = form.data.slug.trim() || slugifyTitle(form.data.name) || 'category-slug';
    const serpTitle = form.data.seo_title.trim() || (form.data.name.trim() ? `${form.data.name} | Radiant` : 'Category | Radiant');
    const serpDescription =
        form.data.seo_description.trim() ||
        form.data.description.trim() ||
        'Browse curated Radiant home and workspace essentials directly on Amazon.';

    return (
        <AdminLayout title={mode === 'create' ? 'Create Category' : 'Edit Category'}>
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-white px-5 py-4 sm:px-6">
                    <div className="flex items-center gap-3">
                        <Link
                            href={adminRoutes.categories()}
                            className={cn(buttonVariants({ variant: 'outline' }), 'h-9 px-3 text-xs font-medium')}
                        >
                            <ArrowLeft className="mr-1.5 h-4 w-4" />
                            Back
                        </Link>
                        <div>
                            <p className="font-heading text-base font-semibold text-foreground">
                                {mode === 'create' ? 'Create New Category' : 'Edit Category'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Organize products into storefront filter groups and homepage showcase categories.
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                        {mode === 'edit' && form.data.slug ? (
                            <a
                                href={`${storefrontRoutes.products()}?category=${encodeURIComponent(form.data.slug)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={cn(buttonVariants({ variant: 'outline' }), 'h-9 px-3.5 text-xs font-medium')}
                            >
                                <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                View on Storefront
                            </a>
                        ) : null}

                        {mode === 'edit' ? (
                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleDelete}
                                disabled={form.processing}
                                className="h-9 px-3.5 text-xs font-medium text-destructive hover:text-destructive"
                            >
                                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                                Delete
                            </Button>
                        ) : null}

                        <Button type="submit" disabled={form.processing} className="h-9 px-4 text-xs font-medium">
                            <Save className="mr-1.5 h-4 w-4" />
                            {form.processing ? 'Saving...' : mode === 'create' ? 'Create Category' : 'Save Changes'}
                        </Button>
                    </div>
                </div>

                <div className="grid items-start gap-6 xl:grid-cols-12">
                    <div className="space-y-6 xl:col-span-7">
                        <Card className="border-border shadow-none">
                            <CardHeader className="border-b border-border px-6 py-4">
                                <CardTitle className="font-heading text-base font-semibold">Category Identity &amp; Visibility</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="name" className="text-xs font-medium">
                                        Category Name *
                                    </Label>
                                    <Input
                                        id="name"
                                        required
                                        value={form.data.name}
                                        onChange={(e) => form.setData('name', e.target.value)}
                                        placeholder="Study & Bed Tables"
                                        className="h-10 text-sm"
                                    />
                                    {form.errors.name ? <p className="text-xs text-destructive">{form.errors.name}</p> : null}
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="slug" className="text-xs font-medium">
                                            URL Slug *
                                        </Label>
                                        <button
                                            type="button"
                                            onClick={handleGenerateSlug}
                                            className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                        >
                                            <Sparkles className="h-3 w-3" />
                                            Generate from title
                                        </button>
                                    </div>
                                    <Input
                                        id="slug"
                                        value={form.data.slug}
                                        onChange={(e) => form.setData('slug', e.target.value)}
                                        placeholder="study-bed-tables"
                                        className="h-10 font-mono text-xs"
                                    />
                                    {form.errors.slug ? <p className="text-xs text-destructive">{form.errors.slug}</p> : null}
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="description" className="text-xs font-medium">
                                        Description
                                    </Label>
                                    <Textarea
                                        id="description"
                                        rows={3}
                                        value={form.data.description}
                                        onChange={(e) => form.setData('description', e.target.value)}
                                        placeholder="Short overview shown to shoppers and search engines..."
                                        className="text-sm"
                                    />
                                    {form.errors.description ? <p className="text-xs text-destructive">{form.errors.description}</p> : null}
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label className="text-xs font-medium">Category Image</Label>
                                    <div className="grid gap-2 sm:grid-cols-2">
                                        <MediaSelect
                                            value={form.data.image_url}
                                            onChange={(url) => form.setData('image_url', url)}
                                            options={mediaAssets}
                                            allowEmpty
                                            emptyLabel="No image selected"
                                            className="h-10"
                                        />
                                        <Input
                                            value={form.data.image_url}
                                            onChange={(e) => form.setData('image_url', e.target.value)}
                                            placeholder="/images/... or https://..."
                                            className="h-10 text-xs"
                                        />
                                    </div>
                                    {form.errors.image_url ? <p className="text-xs text-destructive">{form.errors.image_url}</p> : null}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="sort_order" className="text-xs font-medium">
                                        Sort Order
                                    </Label>
                                    <Input
                                        id="sort_order"
                                        type="number"
                                        min={0}
                                        max={999}
                                        value={form.data.sort_order}
                                        onChange={(e) => form.setData('sort_order', Number(e.target.value) || 0)}
                                        className="h-10 text-sm"
                                    />
                                </div>

                                <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3">
                                    <div>
                                        <p className="text-xs font-medium text-foreground">Visible on Storefront</p>
                                        <p className="text-[11px] text-muted-foreground">Shows when category has active items</p>
                                    </div>
                                    <Switch
                                        checked={form.data.is_active}
                                        onCheckedChange={(val) => form.setData('is_active', val)}
                                    />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border shadow-none">
                            <CardHeader className="border-b border-border px-6 py-4">
                                <CardTitle className="font-heading text-base font-semibold">SEO &amp; Sitemap Settings</CardTitle>
                            </CardHeader>
                            <CardContent className="grid gap-4 p-6 sm:grid-cols-2">
                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="seo_title" className="text-xs font-medium">
                                        SEO Title
                                    </Label>
                                    <Input
                                        id="seo_title"
                                        value={form.data.seo_title}
                                        onChange={(e) => form.setData('seo_title', e.target.value)}
                                        placeholder="Optional Google title override..."
                                        className="h-10 text-sm"
                                    />
                                    {form.errors.seo_title ? <p className="text-xs text-destructive">{form.errors.seo_title}</p> : null}
                                </div>

                                <div className="space-y-1.5 sm:col-span-2">
                                    <Label htmlFor="seo_description" className="text-xs font-medium">
                                        SEO Description
                                    </Label>
                                    <Textarea
                                        id="seo_description"
                                        rows={2}
                                        value={form.data.seo_description}
                                        onChange={(e) => form.setData('seo_description', e.target.value)}
                                        placeholder="Meta description shown in search engine results..."
                                        className="text-sm"
                                    />
                                    {form.errors.seo_description ? (
                                        <p className="text-xs text-destructive">{form.errors.seo_description}</p>
                                    ) : null}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="sitemap_priority" className="text-xs font-medium">
                                        Sitemap Priority
                                    </Label>
                                    <Input
                                        id="sitemap_priority"
                                        type="number"
                                        min={0}
                                        max={1}
                                        step={0.1}
                                        value={form.data.sitemap_priority}
                                        onChange={(e) => form.setData('sitemap_priority', Number(e.target.value))}
                                        className="h-10 text-sm"
                                    />
                                </div>

                                <div className="space-y-1.5">
                                    <Label className="text-xs font-medium">Change Frequency</Label>
                                    <Select
                                        value={form.data.sitemap_change_freq}
                                        onValueChange={(val) => form.setData('sitemap_change_freq', val)}
                                    >
                                        <SelectTrigger className="h-10 text-sm">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {CHANGE_FREQ_OPTIONS.map((freq) => (
                                                <SelectItem key={freq} value={freq}>
                                                    {freq}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3 sm:col-span-2">
                                    <div>
                                        <p className="text-xs font-medium text-foreground">Include in /sitemap.xml</p>
                                        <p className="text-[11px] text-muted-foreground">Allow search engines to discover this category</p>
                                    </div>
                                    <Switch
                                        checked={form.data.include_in_sitemap}
                                        onCheckedChange={(val) => form.setData('include_in_sitemap', val)}
                                    />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-6 xl:sticky xl:top-20 xl:col-span-5">
                        <Card className="border-border shadow-none">
                            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-6 py-4">
                                <CardTitle className="font-heading text-sm font-semibold">Category Card Preview</CardTitle>
                                <Badge className={form.data.is_active ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-secondary text-muted-foreground'}>
                                    {form.data.is_active ? 'Active' : 'Hidden'}
                                </Badge>
                            </CardHeader>
                            <CardContent className="space-y-5 p-6">
                                <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-canvas p-4">
                                    <div className="min-w-0 space-y-1.5">
                                        <span className="inline-block rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-medium text-accent-foreground">
                                            {productCount} {productCount === 1 ? 'Product' : 'Products'}
                                        </span>
                                        <p className="truncate font-heading text-base font-semibold text-foreground">
                                            {form.data.name.trim() || 'Category Name'}
                                        </p>
                                        <p className="line-clamp-2 text-xs text-muted-foreground">
                                            {form.data.description.trim() || 'Add a short category description to highlight products in this group.'}
                                        </p>
                                    </div>
                                    {form.data.image_url ? (
                                        <AdminProductThumb
                                            src={form.data.image_url}
                                            alt={form.data.name || 'Category'}
                                            className="h-16 w-16 shrink-0 rounded-lg"
                                        />
                                    ) : (
                                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-border bg-white text-muted-foreground">
                                            <FolderTree className="h-6 w-6" />
                                        </div>
                                    )}
                                </div>

                                <div className="rounded-lg border border-border bg-white p-4">
                                    <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Google SERP Preview</p>
                                    <p className="truncate text-xs text-[#188038]">
                                        {cleanBase}/products?category={previewSlug}
                                    </p>
                                    <p className="mt-0.5 truncate text-base font-medium text-[#1A0DAB]">{serpTitle}</p>
                                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#4D5156]">{serpDescription}</p>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </form>
        </AdminLayout>
    );
}
