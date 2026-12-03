import type { InertiaFormProps } from '@inertiajs/react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { ProductEditorValues } from '../types';

export function ProductMarketplaceLinksCard({ form }: { form: InertiaFormProps<ProductEditorValues> }) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Marketplace Redirect Links (Amazon &amp; Flipkart)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 p-4">
                <div className="space-y-1.5">
                    <Label htmlFor="amazon_url" className="text-xs">
                        Amazon Product URL
                    </Label>
                    <Input
                        id="amazon_url"
                        className="h-8 text-xs"
                        placeholder="https://www.amazon.in/..."
                        value={form.data.amazon_url}
                        onChange={(e) => form.setData('amazon_url', e.target.value)}
                    />
                    <p className="text-[11px] text-muted-foreground">
                        When filled, the green &ldquo;Buy on Amazon&rdquo; button dynamically renders and tracks clicks via /go/
                        {form.data.slug || 'slug'}?platform=amazon.
                    </p>
                    {form.errors.amazon_url ? <p className="text-[11px] text-destructive">{form.errors.amazon_url}</p> : null}
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="flipkart_url" className="text-xs">
                        Flipkart Product URL
                    </Label>
                    <Input
                        id="flipkart_url"
                        className="h-8 text-xs"
                        placeholder="https://www.flipkart.com/..."
                        value={form.data.flipkart_url}
                        onChange={(e) => form.setData('flipkart_url', e.target.value)}
                    />
                    <p className="text-[11px] text-muted-foreground">
                        When filled, the &ldquo;Buy on Flipkart&rdquo; button dynamically appears on the card and product page.
                    </p>
                    {form.errors.flipkart_url ? <p className="text-[11px] text-destructive">{form.errors.flipkart_url}</p> : null}
                </div>
            </CardContent>
        </Card>
    );
}
