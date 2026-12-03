import { Badge } from '@/components/ui/badge';

export function ProductStatusBadge({ status }: { status: string }) {
    if (status === 'ACTIVE') {
        return <Badge className="rounded-full bg-[#E8F5EE] text-[11px] font-medium text-[#157A4A]">Active</Badge>;
    }
    if (status === 'DRAFT') {
        return <Badge className="rounded-full bg-[#FEF3DC] text-[11px] font-medium text-[#8A5A00]">Draft</Badge>;
    }
    return <Badge className="rounded-full bg-[#FDECEC] text-[11px] font-medium text-[#B42318]">Archived</Badge>;
}
