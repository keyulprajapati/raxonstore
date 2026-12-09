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
        <div className="space-y-4 rounded-xl border border-border bg-canvas/60 p-4 sm:col-span-2 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                    <p className="font-heading text-sm font-semibold text-foreground">{title}</p>
                    <p className="text-xs leading-relaxed text-muted-foreground">{description}</p>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-9 bg-white px-3.5 text-xs font-medium"
                    onClick={() => onChange([...items, { label: 'New Page', href: defaultHref }])}
                >
                    <Plus className="mr-1.5 h-3.5 w-3.5 text-primary" />
                    Add Link
                </Button>
            </div>

            {items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border bg-white px-4 py-6 text-center text-sm text-muted-foreground">
                    No links configured. Click &ldquo;Add Link&rdquo; to add a navigation item.
                </div>
            ) : (
                <div className="space-y-3">
                    {items.map((item, index) => {
                        const currentHref = item.href || '';
                        const inAvailableRoutes = availableRoutes.some((r) => r.path === currentHref);
                        const isCustomMode = customHrefRows[index] ?? Boolean(currentHref && !inAvailableRoutes);

                        return (
                            <div
                                key={`${fieldName}-${index}`}
                                className="grid gap-3 rounded-lg border border-border bg-white p-3.5 sm:grid-cols-12 sm:items-end"
                            >
                                <div className="space-y-1.5 sm:col-span-5">
                                    <Label className="text-xs font-medium text-muted-foreground">Label *</Label>
                                    <Input
                                        className="h-10 text-sm"
                                        placeholder="e.g. Home, Products, About"
                                        value={item.label}
                                        onChange={(e) => {
                                            const next = [...items];
                                            next[index] = { ...next[index], label: e.target.value };
                                            onChange(next);
                                        }}
                                    />
                                </div>

                                <div className="space-y-1.5 sm:col-span-6">
                                    <div className="flex items-center justify-between">
                                        <Label className="text-xs font-medium text-muted-foreground">Destination Route *</Label>
                                        {isCustomMode ? (
                                            <button
                                                type="button"
                                                onClick={() => setCustomHrefRows((prev) => ({ ...prev, [index]: false }))}
                                                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                                            >
                                                <List className="h-3 w-3" />
                                                Choose Route
                                            </button>
                                        ) : null}
                                    </div>

                                    {isCustomMode ? (
                                        <Input
                                            className="h-10 font-mono text-sm"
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
                                            className="h-10 px-3 text-sm"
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
                                        size="icon"
                                        onClick={() => onChange(items.filter((_, i) => i !== index))}
                                        aria-label="Remove link"
                                        className="h-10 w-10 text-muted-foreground hover:border-destructive hover:text-destructive"
                                    >
                                        <Trash2 className="h-4 w-4" />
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
