import { router, useForm } from '@inertiajs/react';
import { BookOpen, CheckCircle2, Download, ExternalLink, PlugZap, RefreshCw, Save, XCircle } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { usePermissions } from '@/hooks/use-permissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { formatShortDateTime } from '@/lib/formatters';
import { adminRoutes } from '@/lib/routes';

interface ConnectionItem {
    platform: 'AMAZON' | 'FLIPKART';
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

function ConnectionCard({ connection }: { connection: ConnectionItem }) {
    const isAmazon = connection.platform === 'AMAZON';
    const [busyAction, setBusyAction] = useState<'test' | 'sync' | null>(null);

    const form = useForm({
        enabled: connection.enabled,
        auto_sync_frequency: connection.auto_sync_frequency,
        default_import_status: connection.default_import_status,
        client_id: String(connection.fields.client_id ?? ''),
        client_secret: '',
        refresh_token: '',
        seller_id: String(connection.fields.seller_id ?? ''),
        marketplace_id: String(connection.fields.marketplace_id ?? 'A21TJRUUN4KGV'),
        endpoint: String(connection.fields.endpoint ?? 'https://sellingpartnerapi-eu.amazon.com'),
        app_id: String(connection.fields.app_id ?? ''),
        app_secret: '',
        base_url: String(connection.fields.base_url ?? 'https://api.flipkart.net/sellers'),
        oauth_url: String(connection.fields.oauth_url ?? 'https://api.flipkart.net/oauth-service/oauth/token'),
    });

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(adminRoutes.marketplaceSyncUpdate(connection.platform), {
            preserveScroll: true,
            onSuccess: () => {
                form.setData((prev) => ({
                    ...prev,
                    client_secret: '',
                    refresh_token: '',
                    app_secret: '',
                }));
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
                        <CardTitle className="font-heading text-base font-semibold">
                            {isAmazon ? 'Amazon SP-API' : 'Flipkart Seller API'}
                        </CardTitle>
                        <CardDescription className="mt-1 text-xs">
                            {isAmazon
                                ? 'Fetch seller listings, ASINs, descriptions, and images from Amazon Seller Central.'
                                : 'Fetch active listings, FSNs, descriptions, and images from Flipkart Seller Hub.'}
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

                    {isAmazon ? (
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
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">LWA Client Secret</Label>
                                <Input
                                    type="password"
                                    value={form.data.client_secret}
                                    onChange={(e) => form.setData('client_secret', e.target.value)}
                                    placeholder={
                                        connection.fields.has_client_secret ? 'Saved (leave blank to keep)' : 'Enter Client Secret'
                                    }
                                    className="h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Seller / Merchant ID</Label>
                                <Input
                                    value={form.data.seller_id}
                                    onChange={(e) => form.setData('seller_id', e.target.value)}
                                    placeholder="A1XXXXXXXXXXXX"
                                    className="h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5 sm:col-span-2">
                                <Label className="text-xs font-medium">LWA Refresh Token</Label>
                                <Input
                                    type="password"
                                    value={form.data.refresh_token}
                                    onChange={(e) => form.setData('refresh_token', e.target.value)}
                                    placeholder={
                                        connection.fields.has_refresh_token ? 'Saved (leave blank to keep)' : 'Atzr|IwEBIA...'
                                    }
                                    className="h-9 text-sm"
                                />
                            </div>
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
                    ) : (
                        <div className="grid gap-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">App ID (Client ID)</Label>
                                <Input
                                    value={form.data.app_id}
                                    onChange={(e) => form.setData('app_id', e.target.value)}
                                    placeholder="Enter Flipkart App ID"
                                    className="h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">App Secret</Label>
                                <Input
                                    type="password"
                                    value={form.data.app_secret}
                                    onChange={(e) => form.setData('app_secret', e.target.value)}
                                    placeholder={
                                        connection.fields.has_app_secret ? 'Saved (leave blank to keep)' : 'Enter App Secret'
                                    }
                                    className="h-9 text-sm"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">Seller API Base URL</Label>
                                <Input
                                    value={form.data.base_url}
                                    onChange={(e) => form.setData('base_url', e.target.value)}
                                    className="h-9 font-mono text-xs"
                                />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-xs font-medium">OAuth Token URL</Label>
                                <Input
                                    value={form.data.oauth_url}
                                    onChange={(e) => form.setData('oauth_url', e.target.value)}
                                    className="h-9 font-mono text-xs"
                                />
                            </div>
                        </div>
                    )}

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
                            <Button type="submit" size="sm" disabled={form.processing} className="h-9 text-sm">
                                <Save className="mr-1.5 h-4 w-4" />
                                {form.processing ? 'Saving...' : 'Save'}
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={!connection.has_required_credentials || busyAction !== null}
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
                                disabled={!connection.has_required_credentials || busyAction !== null}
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
        title: 'Check your Amazon app and send new keys',
        description: 'For the store owner: check the Seller Central India app, create fresh keys with Product Listing, and send them safely.',
        open: adminRoutes.amazonKeysGuide(),
        pdf: adminRoutes.amazonKeysGuidePdf(),
    },
    {
        title: 'Amazon setup guide (self-serve)',
        description: 'For the store owner: set up the app in Seller Central, then paste the 3 keys into this page themselves.',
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
}: {
    connections: ConnectionItem[];
    logs: SyncLogItem[];
}) {
    const { canManage } = usePermissions();

    return (
        <AdminLayout title="Marketplace Sync">
            <div className="space-y-5">
                {canManage ? <AmazonGuideCard /> : null}

                <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                    {connections.map((conn) => (
                        <ConnectionCard key={conn.platform} connection={conn} />
                    ))}
                </div>

                <Card className="border-border shadow-none">
                    <CardHeader className="border-b border-border px-5 py-4">
                        <CardTitle className="font-heading text-base font-semibold">Recent Sync Runs</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        {logs.length === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">
                                No sync runs recorded yet. Save your API credentials above and click <strong>Sync Now</strong>.
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[680px] text-sm">
                                    <thead>
                                        <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                            <th className="px-4">Platform</th>
                                            <th className="px-3">Trigger</th>
                                            <th className="px-3">Status</th>
                                            <th className="px-3 text-right">Fetched</th>
                                            <th className="px-3 text-right">Created</th>
                                            <th className="px-3 text-right">Updated</th>
                                            <th className="px-3">Time</th>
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
                                                <td className="px-3 text-xs tabular-nums text-muted-foreground">
                                                    {log.started_at ? formatShortDateTime(log.started_at) : '—'}
                                                </td>
                                                <td className="max-w-[260px] truncate px-4 text-xs text-muted-foreground" title={log.error_message || ''}>
                                                    {log.error_message || 'Completed'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
