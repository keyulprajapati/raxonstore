import { Link } from '@inertiajs/react';
import { flexRender, type OnChangeFn, type RowSelectionState } from '@tanstack/react-table';
import { getCoreRowModel, useLegacyTable, type LegacyColumnDef } from '@tanstack/react-table/legacy';
import { ExternalLink, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { adminRoutes, storefrontRoutes } from '@/lib/routes';
import type { AdminProductRow } from '../types';
import { ProductStatusBadge } from './ProductStatusBadge';

interface ProductsTableProps {
    products: AdminProductRow[];
    rowSelection: RowSelectionState;
    onRowSelectionChange: OnChangeFn<RowSelectionState>;
    onDeleteRequest: (product: AdminProductRow) => void;
    page: number;
    pageSize: number;
    totalItems: number;
    onPageChange: (page: number) => void;
    onPageSizeChange: (pageSize: number) => void;
}

export function ProductsTable({
    products,
    rowSelection,
    onRowSelectionChange,
    onDeleteRequest,
    page,
    pageSize,
    totalItems,
    onPageChange,
    onPageSizeChange,
}: ProductsTableProps) {
    const columns = useMemo<LegacyColumnDef<AdminProductRow>[]>(
        () => [
            {
                id: 'select',
                header: ({ table }) => (
                    <Checkbox
                        checked={table.getIsAllPageRowsSelected()}
                        onCheckedChange={(val) => table.toggleAllPageRowsSelected(Boolean(val))}
                        aria-label="Select all products"
                    />
                ),
                cell: ({ row }) => (
                    <Checkbox
                        checked={row.getIsSelected()}
                        onCheckedChange={(val) => row.toggleSelected(Boolean(val))}
                        aria-label={`Select ${row.original.name}`}
                    />
                ),
            },
            {
                accessorKey: 'name',
                header: 'Product',
                cell: ({ row }) => {
                    const item = row.original;
                    return (
                        <div className="flex items-center gap-2.5">
                            <img
                                src={item.thumbnailUrl}
                                alt={item.name}
                                className="h-8 w-8 shrink-0 rounded border border-border bg-canvas object-contain"
                            />
                            <div className="min-w-0">
                                <Link href={adminRoutes.productEdit(item.id)} className="block max-w-[300px] truncate font-medium text-foreground hover:text-primary">
                                    {item.name}
                                </Link>
                                <span className="block max-w-[260px] truncate text-[11px] text-muted-foreground">/{item.slug}</span>
                            </div>
                        </div>
                    );
                },
            },
            {
                accessorKey: 'category',
                header: 'Category',
                cell: ({ row }) => <span className="text-xs text-muted-foreground">{row.original.category?.name || 'Uncategorized'}</span>,
            },
            {
                accessorKey: 'status',
                header: 'Status',
                cell: ({ row }) => <ProductStatusBadge status={row.original.status} />,
            },
            {
                id: 'marketplaces',
                header: 'Redirects',
                cell: ({ row }) => (
                    <div className="flex items-center gap-1">
                        {row.original.amazonUrl ? <Badge className="rounded-full bg-[#E8F5EE] text-[10px] text-[#157A4A]">Amazon</Badge> : null}
                        {row.original.flipkartUrl ? <Badge className="rounded-full bg-[#E6F0FE] text-[10px] text-[#1D4ED8]">Flipkart</Badge> : null}
                        {!row.original.amazonUrl && !row.original.flipkartUrl ? <span className="text-[11px] text-muted-foreground">None</span> : null}
                    </div>
                ),
            },
            {
                id: 'sitemap',
                header: 'Sitemap',
                cell: ({ row }) => (
                    <Badge
                        className={`rounded-full text-[10px] ${
                            row.original.includeInSitemap ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-secondary text-muted-foreground'
                        }`}
                    >
                        {row.original.includeInSitemap ? 'Indexed' : 'Excluded'}
                    </Badge>
                ),
            },
            {
                accessorKey: 'clickCount',
                header: () => <div className="text-right">Clicks</div>,
                cell: ({ row }) => <div className="text-right font-medium tabular-nums">{row.original.clickCount}</div>,
            },
            {
                id: 'actions',
                header: '',
                cell: ({ row }) => {
                    const item = row.original;
                    return (
                        <div className="flex justify-end">
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" aria-label="Product actions" className="h-7 w-7">
                                        <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem asChild>
                                        <Link href={adminRoutes.productEdit(item.id)}>
                                            <Pencil className="mr-2 h-3.5 w-3.5" />
                                            Edit &amp; Live Preview
                                        </Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <a href={storefrontRoutes.productShow(item.slug)} target="_blank" rel="noopener noreferrer">
                                            <ExternalLink className="mr-2 h-3.5 w-3.5" />
                                            View Storefront Page
                                        </a>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onSelect={() => onDeleteRequest(item)} className="cursor-pointer text-destructive focus:text-destructive">
                                        <Trash2 className="mr-2 h-3.5 w-3.5" />
                                        Delete
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    );
                },
            },
        ],
        [onDeleteRequest],
    );

    const table = useLegacyTable({
        data: products,
        columns,
        getRowId: (row) => row.id,
        getCoreRowModel: getCoreRowModel(),
        onRowSelectionChange,
        state: { rowSelection },
    });

    return (
        <div className="overflow-hidden rounded-lg border border-border bg-white">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                    <thead>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <tr key={headerGroup.id} className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                {headerGroup.headers.map((header) => (
                                    <th key={header.id} className="px-3.5">
                                        {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                                    </th>
                                ))}
                            </tr>
                        ))}
                    </thead>
                    <tbody>
                        {table.getRowModel().rows.map((row) => (
                            <tr key={row.id} className="h-12 border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                {row.getVisibleCells().map((cell) => (
                                    <td key={cell.id} className="px-3.5 py-2.5">
                                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <AdminPagination
                page={page}
                pageSize={pageSize}
                totalItems={totalItems}
                pageSizeOptions={[10, 20, 50, 100]}
                onPageChange={onPageChange}
                onPageSizeChange={onPageSizeChange}
            />
        </div>
    );
}
