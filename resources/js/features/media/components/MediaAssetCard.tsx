import { Copy, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatBytes } from '@/lib/formatters';
import type { MediaRow } from '../types';

interface MediaAssetCardProps {
    asset: MediaRow;
    canDelete: boolean;
    isDeleting: boolean;
    onCopy: (url: string) => void;
    onDelete: (id: string) => void;
}

export function MediaAssetCard({ asset, canDelete, isDeleting, onCopy, onDelete }: MediaAssetCardProps) {
    return (
        <div className="flex flex-col overflow-hidden rounded-lg border border-border bg-white">
            <div className="relative aspect-[4/3] border-b border-border bg-canvas p-2">
                <img src={asset.url} alt={asset.originalName} className="h-full w-full object-contain p-2" loading="lazy" />
                <Badge className="absolute top-2 right-2 rounded-full border border-border bg-white/95 text-[10px] text-foreground">
                    {asset.folder}
                </Badge>
            </div>
            <div className="space-y-2 p-3">
                <p className="truncate text-xs font-medium text-foreground">{asset.originalName}</p>
                <p className="text-[11px] tabular-nums text-muted-foreground">{formatBytes(asset.sizeBytes)}</p>
                <div className="flex items-center gap-1.5 pt-1">
                    <Button type="button" variant="outline" size="sm" onClick={() => onCopy(asset.url)} className="h-7 flex-1 text-[11px]">
                        <Copy className="mr-1 h-3 w-3" />
                        Copy Path
                    </Button>
                    {asset.isDeletable && canDelete ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={isDeleting}
                            onClick={() => onDelete(asset.id)}
                            aria-label="Delete asset"
                            className="h-7 w-7 text-destructive"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                    ) : null}
                </div>
            </div>
        </div>
    );
}
