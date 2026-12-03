import { Trash2 } from 'lucide-react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { SITEMAP_CHANGE_FREQS } from '@/constants/seo';
import type { SitemapRow } from '../types';

interface SitemapRoutesTableProps {
    rows: SitemapRow[];
    totalCount: number;
    page: number;
    pageSize: number;
    updating: boolean;
    onToggle: (row: SitemapRow, checked: boolean) => void;
    onPriorityOrFreq: (row: SitemapRow, priority: number, changeFreq: string) => void;
    onDeleteCustom: (id: string) => void;
    onPageChange: (page: number) => void;
    onPageSizeChange: (size: number) => void;
}

export function SitemapRoutesTable({
    rows,
    totalCount,
    page,
    pageSize,
    updating,
    onToggle,
    onPriorityOrFreq,
    onDeleteCustom,
    onPageChange,
    onPageSizeChange,
}: SitemapRoutesTableProps) {
    return (
        <Card className="border-border shadow-none lg:col-span-8">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">All Managed Routes ({totalCount})</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <table className="w-full text-[13px]">
                        <thead>
                            <tr className="h-[34px] border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                <th className="px-4">Route / Path</th>
                                <th className="px-3">Type</th>
                                <th className="px-3">Priority</th>
                                <th className="px-3">Freq</th>
                                <th className="px-3">Include</th>
                                <th className="px-4 text-right"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((row) => (
                                <tr key={`${row.type}-${row.id}`} className="h-[40px] border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                    <td className="px-4 py-2">
                                        <p className="max-w-[240px] truncate font-medium text-foreground">{row.label}</p>
                                        <p className="max-w-[240px] truncate font-mono text-[11px] text-muted-foreground">{row.path}</p>
                                    </td>
                                    <td className="px-3">
                                        <Badge className="rounded-full bg-secondary text-[10px] uppercase text-foreground">{row.type}</Badge>
                                    </td>
                                    <td className="px-3">
                                        <Select value={String(row.priority)} onValueChange={(val) => onPriorityOrFreq(row, Number(val), row.changeFreq)}>
                                            <SelectTrigger className="h-7 w-16 text-xs tabular-nums">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {['1', '0.9', '0.8', '0.7', '0.6', '0.5', '0.3'].map((val) => (
                                                    <SelectItem key={val} value={val}>
                                                        {val}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </td>
                                    <td className="px-3">
                                        <Select value={row.changeFreq} onValueChange={(val) => val && onPriorityOrFreq(row, row.priority, val)}>
                                            <SelectTrigger className="h-7 w-24 text-xs">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {SITEMAP_CHANGE_FREQS.map((freq) => (
                                                    <SelectItem key={freq} value={freq}>
                                                        {freq}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </td>
                                    <td className="px-3">
                                        <Switch checked={row.includeInSitemap} disabled={updating} onCheckedChange={(checked) => onToggle(row, checked)} />
                                    </td>
                                    <td className="px-4 text-right">
                                        {row.type === 'custom' ? (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon"
                                                onClick={() => onDeleteCustom(row.id)}
                                                aria-label="Delete custom sitemap entry"
                                                className="h-7 w-7 text-destructive"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                            </Button>
                                        ) : null}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <AdminPagination
                    page={page}
                    pageSize={pageSize}
                    totalItems={totalCount}
                    pageSizeOptions={[10, 20, 50, 100]}
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                />
            </CardContent>
        </Card>
    );
}
