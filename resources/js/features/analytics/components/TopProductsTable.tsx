import { Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { adminRoutes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import type { TopProductStat } from '../types';

export function TopProductsTable({ products }: { products: TopProductStat[] }) {
    return (
        <Card className="border-border shadow-none lg:col-span-7">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border px-4 py-3.5">
                <CardTitle className="font-heading text-[15px] font-semibold">Catalog Products</CardTitle>
                <Link href={adminRoutes.products()} className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'h-8 text-xs')}>
                    View all
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                </Link>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-[13px]">
                        <thead>
                            <tr className="h-[34px] border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                <th className="px-4">Product</th>
                                <th className="px-3">Status</th>
                                <th className="px-3">Marketplaces</th>
                                <th className="px-4 text-right">Clicks</th>
                            </tr>
                        </thead>
                        <tbody>
                            {products.map((product) => (
                                <tr key={product.id} className="h-[36px] border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                    <td className="px-4 py-2">
                                        <Link
                                            href={adminRoutes.productEdit(product.id)}
                                            className="flex items-center gap-2.5 font-medium text-foreground hover:text-primary"
                                        >
                                            <img
                                                src={product.thumbnailUrl}
                                                alt={product.name}
                                                className="h-7 w-7 shrink-0 rounded border border-border bg-canvas object-contain"
                                            />
                                            <span className="max-w-[260px] truncate">{product.name}</span>
                                        </Link>
                                    </td>
                                    <td className="px-3">
                                        <Badge
                                            className={`rounded-full text-[11px] font-medium ${
                                                product.status === 'ACTIVE' ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-[#FEF3DC] text-[#8A5A00]'
                                            }`}
                                        >
                                            {product.status}
                                        </Badge>
                                    </td>
                                    <td className="px-3 text-xs text-muted-foreground">
                                        {[product.amazonUrl ? 'Amazon' : null, product.flipkartUrl ? 'Flipkart' : null]
                                            .filter(Boolean)
                                            .join(' • ') || 'None'}
                                    </td>
                                    <td className="px-4 text-right font-medium tabular-nums">{product.clickCount}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </CardContent>
        </Card>
    );
}
