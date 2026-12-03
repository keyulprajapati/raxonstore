import { List, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { RouteSelect } from '@/components/admin/route-select';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { NavLinkItem, StorefrontRouteOption } from '@/types';

type LinkFieldName = 'header_nav_links' | 'footer_catalog_links' | 'footer_quick_links';

interface NavLinksEditorProps {
    title: string;
    description: string;
    fieldName: LinkFieldName;
    items: NavLinkItem[];
    onChange: (next: NavLinkItem[]) => void;
    availableRoutes: StorefrontRouteOption[];
    defaultHref?: string;
}

export function NavLinksEditor({
    title,
    description,
    fieldName,
    items,
    onChange,
    availableRoutes,
    defaultHref = '/',
}: NavLinksEditorProps) {
    const [customHrefRows, setCustomHrefRows] = useState<Record<number, boolean>>({});

    return (
        <div className="space-y-3 rounded-md border border-border bg-canvas/50 p-3.5 sm:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <p className="font-heading text-xs font-semibold text-foreground">{title}</p>
                    <p className="text-[11px] text-muted-foreground">{description}</p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 bg-white px-2.5 text-xs"
                    onClick={() => onChange([...items, { label: 'New Page', href: defaultHref }])}
                >
                    <Plus className="mr-1 h-3.5 w-3.5 text-primary" />
                    Add Link
                </Button>
            </div>

            {items.length === 0 ? (
                <div className="rounded border border-dashed border-border bg-white px-3 py-4 text-center text-xs text-muted-foreground">
                    No links configured. Click &ldquo;Add Link&rdquo; to add a page title and route.
                </div>
            ) : (
                <div className="space-y-2">
                    {items.map((item, index) => {
                        const currentHref = item.href || '';
                        const inAvailableRoutes = availableRoutes.some((r) => r.path === currentHref);
                        const isCustomMode = customHrefRows[index] ?? Boolean(currentHref && !inAvailableRoutes);

                        return (
                            <div key={`${fieldName}-${index}`} className="grid gap-2 rounded border border-border bg-white p-2.5 sm:grid-cols-12 sm:items-end">
                                <div className="space-y-1 sm:col-span-5">
                                    <Label className="text-[11px] text-muted-foreground">Page Title *</Label>
                                    <Input
                                        className="h-8 text-xs"
                                        placeholder="e.g. Home, Products, Deals"
                                        value={item.label}
                                        onChange={(e) => {
                                            const next = [...items];
                                            next[index] = { ...next[index], label: e.target.value };
                                            onChange(next);
                                        }}
                                    />
                                </div>

                                <div className="space-y-1 sm:col-span-6">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-[11px] text-muted-foreground">Page Link *</Label>
                                        {isCustomMode ? (
                                            <button
                                                type="button"
                                                onClick={() => setCustomHrefRows((prev) => ({ ...prev, [index]: false }))}
                                                className="inline-flex items-center gap-1 text-[10px] font-medium text-primary hover:underline"
                                            >
                                                <List className="h-2.5 w-2.5" />
                                                Choose Route
                                            </button>
                                        ) : null}
                                    </div>

                                    {isCustomMode ? (
                                        <Input
                                            className="h-8 font-mono text-xs"
                                            placeholder="/products or mailto:... or https://..."
                                            value={item.href}
                                            onChange={(e) => {
                                                const next = [...items];
                                                next[index] = { ...next[index], href: e.target.value };
                                                onChange(next);
                                            }}
                                        />
                                    ) : (
                                        <RouteSelect
                                            value={currentHref}
                                            options={availableRoutes}
                                            allowCustom
                                            onSelectCustom={() => setCustomHrefRows((prev) => ({ ...prev, [index]: true }))}
                                            onChange={(path) => {
                                                const matched = availableRoutes.find((r) => r.path === path);
                                                const next = [...items];
                                                const currentLabel = next[index].label?.trim();
                                                next[index] = {
                                                    label: matched && (!currentLabel || currentLabel === 'New Page') ? matched.label : next[index].label,
                                                    href: path,
                                                };
                                                onChange(next);
                                            }}
                                        />
                                    )}
                                </div>

                                <div className="flex justify-end sm:col-span-1">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onChange(items.filter((_, i) => i !== index))}
                                        aria-label="Remove link"
                                        className="h-8 w-8 p-0 text-muted-foreground hover:border-destructive hover:text-destructive"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
