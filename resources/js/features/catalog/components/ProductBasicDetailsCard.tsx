import { SearchableSelect } from '@/components/admin/searchable-select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { PRODUCT_STATUS_OPTIONS } from '@/constants/product';
import type { InertiaFormProps } from '@inertiajs/react';
import { Sparkles } from 'lucide-react';
import type { ProductEditorValues } from '../types';

interface ProductBasicDetailsCardProps {
    form: InertiaFormProps<ProductEditorValues>;
    categories: Array<{ id: string; name: string }>;
    onGenerateSlug: () => void;
}

export function ProductBasicDetailsCard({ form, categories, onGenerateSlug }: ProductBasicDetailsCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-border border-b px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Product Identity &amp; Status</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 p-4 sm:grid-cols-2">
                <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="name" className="text-xs">
                        Product Title *
                    </Label>
                    <Input
                        id="name"
                        className="h-8 text-[13px]"
                        placeholder="Radiant Multi-Purpose Laptop Table..."
                        value={form.data.name}
                        onChange={(e) => form.setData('name', e.target.value)}
                    />
                    {form.errors.name ? <p className="text-destructive text-[11px]">{form.errors.name}</p> : null}
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <div className="flex items-center justify-between">
                        <Label htmlFor="slug" className="text-xs">
                            URL Slug *
                        </Label>
                        <button
                            type="button"
                            onClick={onGenerateSlug}
                            className="text-primary inline-flex items-center gap-1 text-[11px] font-medium hover:underline"
                        >
                            <Sparkles className="h-3 w-3" />
                            Generate from title
                        </button>
                    </div>
                    <Input
                        id="slug"
                        className="h-8 font-mono text-xs"
                        placeholder="radiant-multi-purpose-laptop-table"
                        value={form.data.slug}
                        onChange={(e) => form.setData('slug', e.target.value)}
                    />
                    {form.errors.slug ? <p className="text-destructive text-[11px]">{form.errors.slug}</p> : null}
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs">Category</Label>
                    <SearchableSelect
                        value={form.data.category_id || 'none'}
                        onChange={(val) => form.setData('category_id', !val || val === 'none' ? '' : val)}
                        options={[{ value: 'none', label: 'Uncategorized' }, ...categories.map((cat) => ({ value: cat.id, label: cat.name }))]}
                        placeholder="Select category"
                        searchPlaceholder="Search categories..."
                    />
                </div>

                <div className="space-y-1.5">
                    <Label className="text-xs">Status</Label>
                    <Select value={form.data.status || 'ACTIVE'} onValueChange={(val) => form.setData('status', val)}>
                        <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {PRODUCT_STATUS_OPTIONS.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                    {option.value}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                    <Label htmlFor="sku" className="text-xs">
                        SKU (Optional)
                    </Label>
                    <Input
                        id="sku"
                        className="h-8 text-xs"
                        placeholder="RXN-317504559"
                        value={form.data.sku}
                        onChange={(e) => form.setData('sku', e.target.value)}
                    />
                </div>

                <div className="border-border bg-canvas flex items-center justify-between rounded-md border px-3 py-2 sm:col-span-2">
                    <div>
                        <p className="text-foreground text-xs font-medium">Featured on Home Storefront</p>
                        <p className="text-muted-foreground text-[11px]">Highlight this product on the homepage showcase</p>
                    </div>
                    <Switch checked={Boolean(form.data.is_featured)} onCheckedChange={(checked) => form.setData('is_featured', checked)} />
                </div>
            </CardContent>
        </Card>
    );
}
