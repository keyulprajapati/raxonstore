import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { PageSeoRow } from '../types';

interface SeoPageListCardProps {
    pages: PageSeoRow[];
    selectedId: string;
    onSelect: (page: PageSeoRow) => void;
}

export function SeoPageListCard({ pages, selectedId, onSelect }: SeoPageListCardProps) {
    return (
        <Card className="border-border shadow-none lg:col-span-4">
            <CardHeader className="border-b border-border px-4 py-3">
                <CardTitle className="font-heading text-[15px] font-semibold">Storefront Pages</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-2">
                {pages.map((page) => {
                    const active = page.id === selectedId;
                    return (
                        <button
                            key={page.id}
                            type="button"
                            onClick={() => onSelect(page)}
                            className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-xs transition-colors ${
                                active ? 'bg-accent font-medium text-accent-foreground' : 'text-foreground hover:bg-canvas'
                            }`}
                        >
                            <div>
                                <p className="font-medium">{page.title}</p>
                                <p className="font-mono text-[11px] text-muted-foreground">{page.path}</p>
                            </div>
                            <Badge className={`rounded-full text-[10px] ${page.no_index ? 'bg-[#FDECEC] text-[#B42318]' : 'bg-[#E8F5EE] text-[#157A4A]'}`}>
                                {page.no_index ? 'NoIndex' : 'Index'}
                            </Badge>
                        </button>
                    );
                })}
            </CardContent>
        </Card>
    );
}
