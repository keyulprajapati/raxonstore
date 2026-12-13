import { router, useForm } from '@inertiajs/react';
import { AlertCircle, CheckCircle2, Copy, Eye, Globe, Save, Settings2, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { usePermissions } from '@/hooks/use-permissions';
import { adminRoutes } from '@/lib/routes';
import type { GoogleAnalyticsReport } from '../types';
import { LazyGoogleAnalyticsChart } from './LazyGoogleAnalyticsChart';

const DAY_OPTIONS = [7, 14, 30] as const;

export function GoogleAnalyticsSection({ report }: { report: GoogleAnalyticsReport }) {
    const { canManage } = usePermissions();
    const [pagesPage, setPagesPage] = useState(1);
    const [pagesSize, setPagesSize] = useState(5);
    const [showConfig, setShowConfig] = useState(
        report.status === 'needs_property_id' || report.status === 'missing_credentials' || report.status === 'error',
    );

    const totalGaPages = Math.max(1, Math.ceil(report.topPages.length / pagesSize));
    const safeGaPage = Math.min(pagesPage, totalGaPages);
    const pagedGaPages = report.topPages.slice((safeGaPage - 1) * pagesSize, safeGaPage * pagesSize);

    const form = useForm({
        ga4_property_id: report.propertyId ?? '',
        ga4_measurement_id: report.measurementId ?? '',
    });

    const handleSaveConfig = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(adminRoutes.analyticsConfig(), {
            preserveScroll: true,
        });
    };

    const handlePeriodChange = (days: number) => {
        router.get(
            adminRoutes.analytics(),
            { days },
            { preserveScroll: true, preserveState: true },
        );
    };

    const copyServiceEmail = async () => {
        if (!report.serviceAccountEmail) return;
        try {
            await navigator.clipboard.writeText(report.serviceAccountEmail);
            toast.success('Service account email copied.');
        } catch {
            toast.error('Failed to copy email.');
        }
    };

    const statusBadge =
        report.status === 'connected' ? (
            <Badge className="rounded-full bg-[#E8F5EE] text-[#157A4A]">
                <CheckCircle2 className="mr-1 h-3 w-3" />
                Connected
            </Badge>
        ) : report.status === 'error' ? (
            <Badge className="rounded-full bg-[#FDECEC] text-destructive">
                <AlertCircle className="mr-1 h-3 w-3" />
                Connection Error
            </Badge>
        ) : (
            <Badge className="rounded-full bg-[#FEF3DC] text-[#8A5A00]">Setup Needed</Badge>
        );

    return (
        <div className="space-y-4">
            <Card className="border-border shadow-none">
                <CardHeader className="flex flex-col gap-3 border-b border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <CardTitle className="font-heading text-base font-semibold">Google Analytics (GA4)</CardTitle>
                            {statusBadge}
                            {report.propertyId ? (
                                <span className="rounded bg-canvas px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                                    Property {report.propertyId}
                                </span>
                            ) : null}
                        </div>
                        <CardDescription className="text-xs">
                            Live site traffic, page views, top pages, and referrers powered by{' '}
                            <code>spatie/laravel-analytics</code>
                            {report.projectId ? ` (${report.projectId})` : ''}.
                        </CardDescription>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {report.status === 'connected' ? (
                            <div className="flex items-center rounded-lg border border-border bg-canvas p-0.5">
                                {DAY_OPTIONS.map((opt) => (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => handlePeriodChange(opt)}
                                        className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                                            report.days === opt
                                                ? 'bg-forest text-white'
                                                : 'text-muted-foreground hover:text-foreground'
                                        }`}
                                    >
                                        {opt}d
                                    </button>
                                ))}
                            </div>
                        ) : null}

                        {canManage ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => setShowConfig((prev) => !prev)}
                                className="h-8 text-xs"
                            >
                                <Settings2 className="mr-1.5 h-3.5 w-3.5" />
                                {showConfig ? 'Hide Setup' : 'Configure GA4'}
                            </Button>
                        ) : null}
                    </div>
                </CardHeader>

                {showConfig && canManage ? (
                    <CardContent className="border-b border-border bg-canvas/60 p-6">
                        <div className="grid gap-6 lg:grid-cols-12">
                            <div className="space-y-2 text-xs text-muted-foreground lg:col-span-5">
                                <p className="font-heading text-sm font-semibold text-foreground">Service Account Credentials</p>
                                <div className="rounded-lg border border-border bg-white p-3.5 space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span>Credentials JSON</span>
                                        <Badge className={report.hasCredentials ? 'bg-[#E8F5EE] text-[#157A4A]' : 'bg-[#FDECEC] text-destructive'}>
                                            {report.hasCredentials ? 'Loaded' : 'Missing'}
                                        </Badge>
                                    </div>
                                    {report.serviceAccountEmail ? (
                                        <div className="space-y-1">
                                            <span className="text-[11px]">Grant Viewer access in GA4 Admin to:</span>
                                            <div className="flex items-center gap-1.5">
                                                <code className="flex-1 truncate rounded bg-canvas px-2 py-1 text-[11px] text-foreground">
                                                    {report.serviceAccountEmail}
                                                </code>
                                                <Button type="button" variant="outline" size="icon" onClick={copyServiceEmail} className="h-7 w-7 shrink-0" aria-label="Copy service account email">
                                                    <Copy className="h-3.5 w-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                    ) : null}
                                </div>
                            </div>

                            <form onSubmit={handleSaveConfig} className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
                                <div className="space-y-1.5">
                                    <Label htmlFor="ga4_property_id" className="text-xs font-medium">
                                        GA4 Numeric Property ID
                                    </Label>
                                    <Input
                                        id="ga4_property_id"
                                        value={form.data.ga4_property_id}
                                        onChange={(e) => form.setData('ga4_property_id', e.target.value)}
                                        placeholder="e.g. 412345678"
                                        disabled={report.propertyIdFromEnv}
                                        className="h-9 bg-white font-mono text-xs"
                                    />
                                    {report.propertyIdFromEnv ? (
                                        <p className="text-[11px] text-muted-foreground">Controlled by ANALYTICS_PROPERTY_ID in .env</p>
                                    ) : form.errors.ga4_property_id ? (
                                        <p className="text-[11px] text-destructive">{form.errors.ga4_property_id}</p>
                                    ) : (
                                        <p className="text-[11px] text-muted-foreground">Found in GA4 Admin → Property Settings</p>
                                    )}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="ga4_measurement_id" className="text-xs font-medium">
                                        GA4 Measurement / GTM Tag ID
                                    </Label>
                                    <Input
                                        id="ga4_measurement_id"
                                        value={form.data.ga4_measurement_id}
                                        onChange={(e) => form.setData('ga4_measurement_id', e.target.value)}
                                        placeholder="e.g. G-XXXXXXXXXX or GTM-5ZNQPTJX"
                                        disabled={report.measurementIdFromEnv}
                                        className="h-9 bg-white font-mono text-xs"
                                    />
                                    {report.measurementIdFromEnv ? (
                                        <p className="text-[11px] text-muted-foreground">Controlled by GA4_MEASUREMENT_ID in .env</p>
                                    ) : form.errors.ga4_measurement_id ? (
                                        <p className="text-[11px] text-destructive">{form.errors.ga4_measurement_id}</p>
                                    ) : (
                                        <p className="text-[11px] text-muted-foreground">Injects gtag.js (G-) or Tag Manager (GTM-) on storefront</p>
                                    )}
                                </div>

                                <div className="flex justify-end sm:col-span-2">
                                    <Button
                                        type="submit"
                                        size="sm"
                                        disabled={form.processing || (report.propertyIdFromEnv && report.measurementIdFromEnv)}
                                        className="h-9 text-xs"
                                    >
                                        <Save className="mr-1.5 h-3.5 w-3.5" />
                                        {form.processing ? 'Saving...' : 'Save Google Analytics IDs'}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </CardContent>
                ) : null}

                <CardContent className="p-6">
                    {report.status === 'connected' ? (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div className="rounded-lg border border-border bg-canvas p-4">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>Active Visitors ({report.days}d)</span>
                                        <Users className="h-4 w-4 text-primary" />
                                    </div>
                                    <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums">
                                        {report.summary.totalVisitors.toLocaleString()}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-border bg-canvas p-4">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>Page Views ({report.days}d)</span>
                                        <Eye className="h-4 w-4 text-primary" />
                                    </div>
                                    <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums text-primary">
                                        {report.summary.totalPageViews.toLocaleString()}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-border bg-canvas p-4">
                                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                                        <span>Top Country</span>
                                        <Globe className="h-4 w-4 text-primary" />
                                    </div>
                                    <p className="mt-1.5 truncate font-heading text-lg font-semibold">
                                        {report.topCountries[0]?.country ?? '—'}
                                    </p>
                                    {report.topCountries[0] ? (
                                        <p className="text-[11px] text-muted-foreground tabular-nums">
                                            {report.topCountries[0].pageViews.toLocaleString()} views
                                        </p>
                                    ) : null}
                                </div>
                                <div className="rounded-lg border border-border bg-canvas p-4">
                                    <p className="text-xs text-muted-foreground">Visitor Mix ({report.days}d)</p>
                                    <div className="mt-2 space-y-1 text-xs">
                                        {report.userTypes.length > 0 ? (
                                            report.userTypes.slice(0, 2).map((ut) => (
                                                <div key={ut.type} className="flex items-center justify-between">
                                                    <span className="text-muted-foreground">{ut.type}</span>
                                                    <span className="font-semibold tabular-nums">{ut.users.toLocaleString()}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <span className="text-muted-foreground">No visitor mix data</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div>
                                <p className="mb-3 font-heading text-sm font-semibold text-foreground">
                                    Daily Visitors &amp; Page Views (Last {report.days} Days)
                                </p>
                                <LazyGoogleAnalyticsChart data={report.dailySeries} />
                            </div>

                            <div className="grid gap-6 lg:grid-cols-2">
                                <div className="overflow-hidden rounded-lg border border-border">
                                    <div className="border-b border-border bg-canvas px-4 py-2.5 text-xs font-semibold text-foreground">
                                        Most Visited Pages
                                    </div>
                                    {report.topPages.length === 0 ? (
                                        <p className="p-4 text-xs text-muted-foreground">No page view data recorded for this period.</p>
                                    ) : (
                                        <>
                                            <table className="w-full text-xs">
                                                <tbody>
                                                    {pagedGaPages.map((pg, idx) => (
                                                        <tr key={`${pg.url}-${idx}`} className="border-b border-border last:border-b-0">
                                                            <td className="max-w-[260px] truncate px-4 py-2.5">
                                                                <p className="truncate font-medium text-foreground">{pg.title}</p>
                                                                <p className="truncate font-mono text-[11px] text-muted-foreground">{pg.url}</p>
                                                            </td>
                                                            <td className="px-4 text-right font-semibold tabular-nums">
                                                                {pg.pageViews.toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                            <AdminPagination
                                                page={safeGaPage}
                                                pageSize={pagesSize}
                                                totalItems={report.topPages.length}
                                                pageSizeOptions={[5, 10]}
                                                onPageChange={setPagesPage}
                                                onPageSizeChange={(size) => {
                                                    setPagesSize(size);
                                                    setPagesPage(1);
                                                }}
                                            />
                                        </>
                                    )}
                                </div>

                                <div className="overflow-hidden rounded-lg border border-border">
                                    <div className="border-b border-border bg-canvas px-4 py-2.5 text-xs font-semibold text-foreground">
                                        Top Referrers &amp; Countries
                                    </div>
                                    <div className="divide-y divide-border text-xs">
                                        {report.topReferrers.length === 0 ? (
                                            <p className="p-4 text-muted-foreground">No referrer traffic recorded yet.</p>
                                        ) : (
                                            report.topReferrers.slice(0, 6).map((ref, idx) => (
                                                <div key={`${ref.source}-${idx}`} className="flex items-center justify-between gap-3 px-4 py-2.5">
                                                    <span className="truncate text-foreground">{ref.source}</span>
                                                    <span className="shrink-0 font-semibold tabular-nums">
                                                        {ref.pageViews.toLocaleString()}
                                                    </span>
                                                </div>
                                            ))
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-lg border border-dashed border-border bg-canvas p-6 text-sm">
                            {report.status === 'error' ? (
                                <div className="space-y-2">
                                    <p className="font-medium text-destructive">Google Analytics Connection Error</p>
                                    <p className="text-xs text-muted-foreground">{report.errorMessage}</p>
                                </div>
                            ) : report.status === 'missing_credentials' ? (
                                <div className="space-y-1.5">
                                    <p className="font-medium text-foreground">Service account JSON file not found</p>
                                    <p className="text-xs text-muted-foreground">
                                        Place your Google Analytics service account JSON at{' '}
                                        <code>storage/app/analytics/service-account-credentials.json</code>.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-1.5">
                                    <p className="font-medium text-foreground">Add your numeric GA4 Property ID to display Google Analytics charts</p>
                                    <p className="text-xs text-muted-foreground">
                                        Service account credentials for{' '}
                                        <code>{report.serviceAccountEmail || 'your service account'}</code> are loaded. Enter the
                                        numeric <strong>GA4 Property ID</strong> above (or set <code>ANALYTICS_PROPERTY_ID</code> in{' '}
                                        <code>.env</code>) and grant Viewer access in Google Analytics.
                                    </p>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
