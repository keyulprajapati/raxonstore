import type { InertiaFormProps } from '@inertiajs/react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { ProductEditorValues } from '../types';

interface ProductContentCardProps {
    form: InertiaFormProps<ProductEditorValues>;
    highlightDraft: string;
    onHighlightDraftChange: (value: string) => void;
    onAddHighlight: () => void;
    onRemoveHighlight: (index: number) => void;
}

export function ProductContentCard({
    form,
    highlightDraft,
    onHighlightDraftChange,
    onAddHighlight,
    onRemoveHighlight,
}: ProductContentCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Descriptions, Highlights &amp; Specs</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="space-y-1.5">
                    <Label htmlFor="short_description" className="text-xs">
                        Short Summary
                    </Label>
                    <Textarea
                        id="short_description"
                        rows={2}
                        className="text-xs"
                        value={form.data.short_description}
                        onChange={(e) => form.setData('short_description', e.target.value)}
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="description" className="text-xs">
                        Full Product Overview
                    </Label>
                    <Textarea
                        id="description"
                        rows={4}
                        className="text-xs"
                        value={form.data.description}
                        onChange={(e) => form.setData('description', e.target.value)}
                    />
                </div>

                <div className="space-y-2">
                    <Label className="text-xs">Key Highlights</Label>
                    <div className="flex gap-2">
                        <Input
                            value={highlightDraft}
                            onChange={(e) => onHighlightDraftChange(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    e.preventDefault();
                                    onAddHighlight();
                                }
                            }}
                            placeholder="Add a feature highlight..."
                            className="h-8 text-xs"
                        />
                        <Button type="button" variant="outline" size="sm" onClick={onAddHighlight} className="h-8 text-xs">
                            Add
                        </Button>
                    </div>
                    <ul className="space-y-1.5">
                        {form.data.highlights.map((item, idx) => (
                            <li key={idx} className="flex items-center justify-between gap-2 rounded border border-border bg-canvas px-2.5 py-1.5 text-xs">
                                <span className="truncate">{item}</span>
                                <button type="button" onClick={() => onRemoveHighlight(idx)} className="text-destructive hover:opacity-80" aria-label="Remove highlight">
                                    <Trash2 className="h-3.5 w-3.5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="space-y-2 border-t border-border pt-4">
                    <div className="flex items-center justify-between">
                        <Label className="text-xs">Specifications Table</Label>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => form.setData('specifications', [...form.data.specifications, { label: '', value: '' }])}
                            className="h-7 text-[11px]"
                        >
                            <Plus className="mr-1 h-3 w-3" />
                            Add Spec
                        </Button>
                    </div>
                    <div className="space-y-2">
                        {form.data.specifications.map((spec, index) => (
                            <div key={index} className="flex items-center gap-2">
                                <Input
                                    className="h-8 w-40 text-xs"
                                    placeholder="e.g. Dimensions"
                                    value={spec.label}
                                    onChange={(e) => {
                                        const updated = [...form.data.specifications];
                                        updated[index] = { ...updated[index], label: e.target.value };
                                        form.setData('specifications', updated);
                                    }}
                                />
                                <Input
                                    className="h-8 flex-1 text-xs"
                                    placeholder="e.g. 24 x 15 Inch"
                                    value={spec.value}
                                    onChange={(e) => {
                                        const updated = [...form.data.specifications];
                                        updated[index] = { ...updated[index], value: e.target.value };
                                        form.setData('specifications', updated);
                                    }}
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                        form.setData(
                                            'specifications',
                                            form.data.specifications.filter((_, i) => i !== index),
                                        )
                                    }
                                    className="h-8 w-8 text-destructive"
                                    aria-label="Remove spec"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
