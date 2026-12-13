import { Link, router, useForm } from '@inertiajs/react';
import { Activity, BookOpen, CheckCircle2, Download, ExternalLink, Eye, EyeOff, PlugZap, RefreshCw, Save, XCircle } from 'lucide-react';
import { useState } from 'react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { usePermissions } from '@/hooks/use-permissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { formatDateTimeWithSeconds, formatShortDateTime } from '@/lib/formatters';
import { adminRoutes } from '@/lib/routes';

interface ConnectionItem {
    platform: 'AMAZON';
    enabled: boolean;
    auto_sync_frequency: 'manual' | 'hourly' | 'daily';
    default_import_status: 'DRAFT' | 'ACTIVE';
    has_required_credentials: boolean;
    last_synced_at: string | null;
    last_status: string | null;
    last_summary: Record<string, unknown> | null;
    fields: Record<string, string | boolean>;
}

interface SyncLogItem {
    id: number;
    platform: string;
    triggered_by: string;
    status: string;
    fetched_count: number;
    created_count: number;
    updated_count: number;
    skipped_count: number;
    error_message: string | null;
    started_at: string | null;
    finished_at: string | null;
}

interface SecretInputProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    visible: boolean;
    onToggleVisible: () => void;
    canViewSecrets: boolean;
    hasStoredValue: boolean;
    emptyPlaceholder: string;
    className?: string;
}

function SecretCredentialField({
    label,
    value,
    onChange,
    visible,
    onToggleVisible,
    canViewSecrets,
    hasStoredValue,
    emptyPlaceholder,
    className = '',
}: SecretInputProps) {
    const placeholder = !canViewSecrets
        ? hasStoredValue
            ? 'Hidden (Admin only)'
            : emptyPlaceholder
        : hasStoredValue
          ? 'Saved (leave blank to keep)'
          : emptyPlaceholder;

    return (
        <div className={`space-y-1.5 ${className}`}>
            <Label className="text-xs font-medium">{label}</Label>
            <div className="relative">
                <Input
                    type={canViewSecrets && visible ? 'text' : 'password'}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    disabled={!canViewSecrets}
                    autoComplete="off"
                    placeholder={placeholder}
                    className={`h-9 text-sm ${canViewSecrets ? 'pr-10' : ''}`}
                />
                {canViewSecrets ? (
                    <button
                        type="button"
                        onClick={onToggleVisible}
                        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
                        title={visible ? 'Hide stored value' : 'Show stored value'}
                        className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground transition-colors hover:text-foreground"
                    >
                        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                ) : null}
            </div>
        </div>
    );
}

function ConnectionCard({ connection, canManage }: { connection: ConnectionItem; canManage: boolean }) {
    const [busyAction, setBusyAction] = useState<'test' | 'sync' | null>(null);
    const [showClientSecret, setShowClientSecret] = useState(false);
    const [showRefreshToken, setShowRefreshToken] = useState(false);

    const form = useForm({
        enabled: connection.enabled,
        auto_sync_frequency: connection.auto_sync_frequency,
        default_import_status: connection.default_import_status,
        client_id: String(connection.fields.client_id ?? ''),
        client_secret: canManage ? String(connection.fields.client_secret ?? '') : '',
        refresh_token: canManage ? String(connection.fields.refresh_token ?? '') : '',
        seller_id: String(connection.fields.seller_id ?? ''),
        marketplace_id: String(connection.fields.marketplace_id ?? 'A21TJRUUN4KGV'),
        endpoint: String(connection.fields.endpoint ?? 'https://sellingpartnerapi-eu.amazon.com'),
    });

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canManage) return;
        form.put(adminRoutes.marketplaceSyncUpdate(connection.platform), {
            preserveScroll: true,
            onSuccess: () => {
                setShowClientSecret(false);
                setShowRefreshToken(false);
            },
        });
    };

    const runAction = (action: 'test' | 'sync') => {
        setBusyAction(action);
        const url =
            action === 'test'
                ? adminRoutes.marketplaceSyncTest(connection.platform)
                : adminRoutes.marketplaceSyncRun(connection.platform);

        router.post(
            url,
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyAction(null),
            },
        );
    };

    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                        <CardTitle className="font-heading text-base font-semibold">Amazon SP-API</CardTitle>
                        <CardDescription className="mt-1 text-xs">
                            Fetch seller listings, ASINs, descriptions, and images from Amazon Seller Central.
                        </CardDescription>
                    </div>
                    <Badge
                        className={`rounded-full text-xs ${
                            connection.has_required_credentials
                                ? 'bg-[#E8F5EE] text-[#157A4A]'
                                : 'bg-secondary text-muted-foreground'
                        }`}
                    >
                        {connection.has_required_credentials ? 'Configured' : 'Not Configured'}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="p-5">
                <form onSubmit={handleSave} className="space-y-4">
                    <div className="flex items-center justify-between rounded-md border border-border bg-canvas px-3.5 py-2.5">
                        <div>
                            <p className="text-sm font-medium text-foreground">Enable Auto-Sync</p>
                            <p className="text-xs text-muted-foreground">Allow scheduled background syncing for {connection.platform}</p>
                        </div>
                        <Switch
                            checked={form.data.enabled}
                            onCheckedChange={(checked) => form.setData('enabled', Boolean(checked))}
                            aria-label={`Enable ${connection.platform} auto-sync`}
                        />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Schedule Frequency</Label>
                            <Select
                                value={form.data.auto_sync_frequency}
                                onValueChange={(val) =>
                                    form.setData('auto_sync_frequency', val as ConnectionItem['auto_sync_frequency'])
                                }
                            >
                                <SelectTrigger className="h-9 text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="hourly">Hourly</SelectItem>
                                    <SelectItem value="daily">Daily</SelectItem>
                                    <SelectItem value="manual">Manual only</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">New Product Status</Label>
                            <Select
                                value={form.data.default_import_status}
                                onValueChange={(val) =>
                                    form.setData('default_import_status', val as ConnectionItem['default_import_status'])
                                }
                            >
                                <SelectTrigger className="h-9 text-sm">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="DRAFT">Draft (review first)</SelectItem>
                                    <SelectItem value="ACTIVE">Active (live immediately)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        <div className="space-y-1.5 sm:col-span-2">
                            <Label className="text-xs font-medium">LWA Client ID</Label>
                            <Input
                                value={form.data.client_id}
                                onChange={(e) => form.setData('client_id', e.target.value)}
                                placeholder="amzn1.application-oa2-client...."
                                className="h-9 text-sm"
                            />
                        </div>
                        <SecretCredentialField
                            label="LWA Client Secret"
                            value={form.data.client_secret}
                            onChange={(val) => form.setData('client_secret', val)}
                            visible={showClientSecret}
                            onToggleVisible={() => setShowClientSecret((prev) => !prev)}
                            canViewSecrets={canManage}
                            hasStoredValue={Boolean(connection.fields.has_client_secret)}
                            emptyPlaceholder="Enter Client Secret"
                        />
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Seller / Merchant ID</Label>
                            <Input
                                value={form.data.seller_id}
                                onChange={(e) => form.setData('seller_id', e.target.value)}
                                placeholder="A1XXXXXXXXXXXX"
                                className="h-9 text-sm"
                            />
                        </div>
                        <SecretCredentialField
                            label="LWA Refresh Token"
                            value={form.data.refresh_token}
                            onChange={(val) => form.setData('refresh_token', val)}
                            visible={showRefreshToken}
                            onToggleVisible={() => setShowRefreshToken((prev) => !prev)}
                            canViewSecrets={canManage}
                            hasStoredValue={Boolean(connection.fields.has_refresh_token)}
                            emptyPlaceholder="Atzr|IwEBIA..."
                            className="sm:col-span-2"
                        />
                        <div className="space-y-1.5">
                            <Label className="text-xs font-medium">Marketplace ID</Label>
                            <Input
                                value={form.data.marketplace_id}
                                onChange={(e) => form.setData('marketplace_id', e.target.value)}
                                placeholder="A21TJRUUN4KGV"
                                className="h-9 font-mono text-xs"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <Label className="text-xs font-medium">SP-API Endpoint</Label>
                                <div className="flex items-center gap-1">
                                    <button
                                        type="button"
                                        onClick={() => form.setData('endpoint', 'https://sellingpartnerapi-eu.amazon.com')}
                                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                                            !form.data.endpoint.includes('sandbox.')
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-secondary text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Production
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => form.setData('endpoint', 'https://sandbox.sellingpartnerapi-eu.amazon.com')}
                                        className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors ${
                                            form.data.endpoint.includes('sandbox.')
                                                ? 'bg-primary text-primary-foreground'
                                                : 'bg-secondary text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        Sandbox
                                    </button>
                                </div>
                            </div>
                            <Input
                                value={form.data.endpoint}
                                onChange={(e) => form.setData('endpoint', e.target.value)}
                                placeholder="https://sellingpartnerapi-eu.amazon.com"
                                className="h-9 font-mono text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                        <div className="text-xs text-muted-foreground">
                            {connection.last_synced_at ? (
                                <span>
                                    Last sync: <strong className="text-foreground">{formatShortDateTime(connection.last_synced_at)}</strong> (
                                    {connection.last_status})
                                </span>
                            ) : (
                                <span>Never synced yet</span>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <Button type="submit" size="sm" disabled={!canManage || form.processing} className="h-9 text-sm">
                                <Save className="mr-1.5 h-4 w-4" />
                                {form.processing ? 'Saving...' : 'Save'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!canManage || !connection.has_required_credentials || busyAction !== null}
                                onClick={() => runAction('test')}
                                className="h-9 text-sm"
                            >
                                <PlugZap className="mr-1.5 h-4 w-4" />
                                {busyAction === 'test' ? 'Testing...' : 'Test'}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                disabled={!canManage || !connection.has_required_credentials || busyAction !== null}
                                onClick={() => runAction('sync')}
                                className="h-9 text-sm"
                            >
                                <RefreshCw className={`mr-1.5 h-4 w-4 ${busyAction === 'sync' ? 'animate-spin' : ''}`} />
                                {busyAction === 'sync' ? 'Syncing...' : 'Sync Now'}
                            </Button>
                        </div>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

const AMAZON_GUIDES = [
    {
        title: 'Amazon Production Setup Guide',
        description: 'Step-by-step guide to approve Production SP-API roles, generate fresh keys in Seller Central, and sync live Amazon.in products.',
        open: adminRoutes.amazonSyncGuide(),
        pdf: adminRoutes.amazonSyncGuidePdf(),
    },
];

/** Visible to OWNER/ADMIN only; the guide routes enforce the same roles server-side. */
function AmazonGuideCard() {
    return (
        <Card className="border-border shadow-none">
            <CardContent className="divide-y divide-border p-0">
                {AMAZON_GUIDES.map((guide) => (
                    <div key={guide.open} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-primary">
                                <BookOpen className="h-5 w-5" />
                            </div>
                            <div>
                                <p className="font-heading text-base font-semibold">{guide.title}</p>
                                <p className="text-sm text-muted-foreground">{guide.description}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 sm:shrink-0">
                            <Button asChild size="sm" className="h-9 text-sm">
                                <a href={guide.open} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-1.5 h-4 w-4" />
                                    Open guide
                                </a>
                            </Button>
                            <Button asChild variant="outline" size="sm" className="h-9 text-sm">
                                <a href={guide.pdf}>
                                    <Download className="mr-1.5 h-4 w-4" />
                                    Download PDF
                                </a>
                            </Button>
                        </div>
                    </div>
                ))}
            </CardContent>
        </Card>
    );
}

export default function MarketplaceSync({
    connections,
    logs,
    logsPage = 1,
    logsPageSize = 10,
    logsTotal = logs.length,
}: {
    connections: ConnectionItem[];
    logs: SyncLogItem[];
    logsPage?: number;
    logsPageSize?: number;
    logsTotal?: number;
}) {
    const { canManage } = usePermissions();

    const navigateLogs = (nextPage: number, nextPageSize: number) => {
        router.get(
            adminRoutes.marketplaceSync(),
            { page: nextPage, pageSize: nextPageSize },
            { preserveScroll: true, preserveState: true },
        );
    };

    return (
        <AdminLayout title="Marketplace Sync">
            <div className="space-y-5">
                {canManage ? <AmazonGuideCard /> : null}

                <div className="grid grid-cols-1 gap-5">
                    {connections.map((conn) => (
                        <ConnectionCard key={conn.platform} connection={conn} canManage={canManage} />
                    ))}
                </div>

                <Card className="border-border shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 border-b border-border px-5 py-4">
                        <CardTitle className="font-heading text-base font-semibold">Recent Sync Runs</CardTitle>
                        <Link
                            href={adminRoutes.jobs()}
                            className={buttonVariants({ variant: 'outline', size: 'sm', className: 'h-8 text-xs' })}
                        >
                            <Activity className="mr-1.5 h-3.5 w-3.5" />
                            Queue &amp; Error Logs
                        </Link>
                    </CardHeader>
                    <CardContent className="p-0">
                        {logsTotal === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                No sync runs recorded yet. Save your API credentials above and click <strong>Sync Now</strong>.
                            </div>
                        ) : (
                            <div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[820px] text-sm">
                                        <thead>
                                            <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                                <th className="px-4">Platform</th>
                                                <th className="px-3">Trigger</th>
                                                <th className="px-3">Status</th>
                                                <th className="px-3 text-right">Fetched</th>
                                                <th className="px-3 text-right">Created</th>
                                                <th className="px-3 text-right">Updated</th>
                                                <th className="px-3">Start Time</th>
                                                <th className="px-3">End Time</th>
                                                <th className="px-4">Details</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {logs.map((log) => (
                                                <tr key={log.id} className="h-12 border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                                    <td className="px-4 font-medium">{log.platform}</td>
                                                    <td className="px-3 capitalize text-muted-foreground">{log.triggered_by}</td>
                                                    <td className="px-3">
                                                        {log.status === 'SUCCESS' ? (
                                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-[#157A4A]">
                                                                <CheckCircle2 className="h-3.5 w-3.5" />
                                                                Success
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
                                                                <XCircle className="h-3.5 w-3.5" />
                                                                {log.status}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-3 text-right tabular-nums">{log.fetched_count}</td>
                                                    <td className="px-3 text-right tabular-nums">{log.created_count}</td>
                                                    <td className="px-3 text-right tabular-nums">{log.updated_count}</td>
                                                    <td className="whitespace-nowrap px-3 text-xs tabular-nums text-muted-foreground">
                                                        {formatDateTimeWithSeconds(log.started_at)}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 text-xs tabular-nums text-muted-foreground">
                                                        {log.finished_at
                                                            ? formatDateTimeWithSeconds(log.finished_at)
                                                            : log.status === 'RUNNING'
                                                              ? 'Running...'
                                                              : '—'}
                                                    </td>
                                                    <td className="max-w-[240px] truncate px-4 text-xs text-muted-foreground" title={log.error_message || ''}>
                                                        {log.error_message || 'Completed'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <AdminPagination
                                    page={logsPage}
                                    pageSize={logsPageSize}
                                    totalItems={logsTotal}
                                    pageSizeOptions={[10, 20, 50, 100]}
                                    onPageChange={(nextPage) => navigateLogs(nextPage, logsPageSize)}
                                    onPageSizeChange={(nextSize) => navigateLogs(1, nextSize)}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
