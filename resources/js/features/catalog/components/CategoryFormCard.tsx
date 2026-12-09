import type { InertiaFormProps } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import type { CategoryFormValues } from '../types';

interface CategoryFormCardProps {
    form: InertiaFormProps<CategoryFormValues>;
    editingId: string | null;
    onReset: () => void;
    onSubmit: (event: React.FormEvent) => void;
}

export function CategoryFormCard({ form, editingId, onReset, onSubmit }: CategoryFormCardProps) {
    return (
        <Card className="border-border shadow-none lg:col-span-5">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">{editingId ? 'Edit Category' : 'New Category'}</CardTitle>
                {editingId ? (
                    <Button type="button" variant="ghost" size="sm" onClick={onReset} className="h-8 text-xs">
                        Cancel
                    </Button>
                ) : null}
            </CardHeader>
            <CardContent className="p-6">
                <form onSubmit={onSubmit} className="space-y-4">
                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Name *</Label>
                        <Input
                            value={form.data.name}
                            onChange={(e) => form.setData('name', e.target.value)}
                            required
                            className="h-10 text-sm"
                            placeholder="Study & Bed Tables"
                        />
                        {form.errors.name ? <p className="text-xs text-destructive">{form.errors.name}</p> : null}
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Slug *</Label>
                        <Input
                            value={form.data.slug}
                            onChange={(e) => form.setData('slug', e.target.value)}
                            className="h-10 font-mono text-sm"
                            placeholder="study-bed-tables"
                        />
                        {form.errors.slug ? <p className="text-xs text-destructive">{form.errors.slug}</p> : null}
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">Description</Label>
                        <Textarea rows={2} value={form.data.description} onChange={(e) => form.setData('description', e.target.value)} className="text-sm" />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">SEO Title</Label>
                        <Input value={form.data.seo_title} onChange={(e) => form.setData('seo_title', e.target.value)} className="h-10 text-sm" />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-sm font-medium">SEO Description</Label>
                        <Textarea
                            rows={2}
                            value={form.data.seo_description}
                            onChange={(e) => form.setData('seo_description', e.target.value)}
                            className="text-sm"
                        />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3">
                        <span className="text-sm font-medium">Visible on Storefront</span>
                        <Switch checked={form.data.is_active} onCheckedChange={(val) => form.setData('is_active', val)} />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-border bg-canvas px-4 py-3">
                        <span className="text-sm font-medium">Include in /sitemap.xml</span>
                        <Switch checked={form.data.include_in_sitemap} onCheckedChange={(val) => form.setData('include_in_sitemap', val)} />
                    </div>

                    <Button type="submit" disabled={form.processing} className="h-10 w-full text-sm font-medium">
                        <Plus className="mr-1.5 h-4 w-4" />
                        {form.processing ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
