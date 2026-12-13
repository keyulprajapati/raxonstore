import { router } from '@inertiajs/react';
import {
    Activity,
    AlertTriangle,
    Clock,
    ExternalLink,
    FileText,
    RefreshCw,
    RotateCcw,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { AdminPagination } from '@/components/admin/admin-pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePermissions } from '@/hooks/use-permissions';
import { AdminLayout } from '@/layouts/AdminLayout';
import { formatBytes, formatDateTimeWithSeconds } from '@/lib/formatters';
import { adminRoutes } from '@/lib/routes';

interface FailedJobItem {
    id: string;
    uuid: string;
    connection: string;
    queue: string;
    jobName: string;
    summary: string;
    exception: string;
    hint: string | null;
    failedAt: string | null;
}

interface PendingJobItem {
    id: string;
    queue: string;
    jobName: string;
    attempts: number;
    isStuck: boolean;
    reservedAt: string | null;
    availableAt: string | null;
    createdAt: string | null;
}

interface SyncIssueItem {
    id: number;
    platform: string;
    triggeredBy: string;
    status: string;
    errorMessage: string;
    hint: string | null;
    startedAt: string | null;
    finishedAt: string | null;
}

interface AppLogErrorItem {
    timestamp: string;
    level: string;
    message: string;
}

interface PaginatedBox<T> {
    items: T[];
    page: number;
    pageSize: number;
    total: number;
}

interface QueueJobsProps {
    summary: {
        queueConnection: string;
        pendingCount: number;
        stuckPendingCount: number;
        failedCount: number;
        failedSyncCount: number;
        runningSyncCount: number;
        logFileSize: number;
    };
    failedJobs: PaginatedBox<FailedJobItem>;
    pendingJobs: PaginatedBox<PendingJobItem>;
    syncIssues: PaginatedBox<SyncIssueItem>;
    recentAppErrors: AppLogErrorItem[];
}

export default function QueueJobs({
    summary,
    failedJobs,
    pendingJobs,
    syncIssues,
    recentAppErrors,
}: QueueJobsProps) {
    const { canManage } = usePermissions();
    const [busyKey, setBusyKey] = useState<string | null>(null);
    const [traceTarget, setTraceTarget] = useState<{ title: string; subtitle: string; body: string; hint?: string | null } | null>(null);

    const navigateParams = (patch: Record<string, number>) => {
        router.get(
            adminRoutes.jobs(),
            {
                failedPage: failedJobs.page,
                failedPageSize: failedJobs.pageSize,
                pendingPage: pendingJobs.page,
                pendingPageSize: pendingJobs.pageSize,
                syncPage: syncIssues.page,
                syncPageSize: syncIssues.pageSize,
                ...patch,
            },
            { preserveScroll: true, preserveState: true },
        );
    };

    const runAction = (key: string, method: 'post' | 'delete', url: string) => {
        setBusyKey(key);
        router[method](
            url,
            method === 'post' ? {} : undefined,
            {
                preserveScroll: true,
                onFinish: () => setBusyKey(null),
            },
        );
    };

    return (
        <AdminLayout title="Queue & Job Logs">
            <div className="space-y-6">
                <div className="flex flex-col gap-3 rounded-xl border border-border bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                    <div>
                        <h2 className="font-heading text-base font-semibold text-foreground">
                            Background Queue &amp; Sync Failure Diagnostics
                        </h2>
                        <p className="text-xs text-muted-foreground">
                            Inspect failed queue jobs, Amazon sync error reasons, stuck workers, and recent application logs without SSH access.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => router.reload()}
                            className="h-9 text-xs"
                        >
                            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                            Refresh
                        </Button>
                        {canManage ? (
                            <Button asChild size="sm" className="h-9 text-xs">
                                <a href={adminRoutes.logViewer()} target="_blank" rel="noopener noreferrer">
                                    <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                                    Open Log Viewer
                                </a>
                            </Button>
                        ) : null}
                    </div>
                </div>

                {summary.stuckPendingCount > 0 ? (
                    <div className="flex items-start gap-3 rounded-xl border border-[#F3D19E] bg-[#FEF7EA] p-4 text-xs text-[#7A4B00]">
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                        <div className="space-y-1">
                            <p className="font-semibold">
                                {summary.stuckPendingCount} job(s) have been waiting in the queue for over 5 minutes
                            </p>
                            <p>
                                The queue connection is <code>{summary.queueConnection}</code>, which means your server needs an active queue worker (Supervisor or Hostinger cron running <code>php artisan queue:work database --stop-when-empty</code>) to process background Sync Now jobs.
                            </p>
                        </div>
                    </div>
                ) : null}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    <Card className="border-border shadow-none">
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Queue Driver</span>
                                <Activity className="h-4 w-4 text-primary" />
                            </div>
                            <p className="mt-1.5 font-heading text-2xl font-semibold uppercase">{summary.queueConnection}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Pending in queue: {summary.pendingCount}</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border shadow-none">
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Failed Queue Jobs</span>
                                <XCircle className="h-4 w-4 text-destructive" />
                            </div>
                            <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums text-destructive">
                                {summary.failedCount}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">Stored in failed_jobs table</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border shadow-none">
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Failed Sync Runs</span>
                                <AlertTriangle className="h-4 w-4 text-[#9A6500]" />
                            </div>
                            <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums">{summary.failedSyncCount}</p>
                            <p className="mt-1 text-xs text-muted-foreground">Currently running: {summary.runningSyncCount}</p>
                        </CardContent>
                    </Card>

                    <Card className="border-border shadow-none">
                        <CardContent className="p-5">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>Laravel Log File</span>
                                <FileText className="h-4 w-4 text-primary" />
                            </div>
                            <p className="mt-1.5 font-heading text-2xl font-semibold tabular-nums">{formatBytes(summary.logFileSize)}</p>
                            <p className="mt-1 text-xs text-muted-foreground">0 extra DB tables (file-based)</p>
                        </CardContent>
                    </Card>
                </div>

                {/* 1. Failed Queue Jobs */}
                <Card className="border-border shadow-none">
                    <CardHeader className="flex flex-col gap-3 border-b border-border px-6 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <CardTitle className="font-heading text-base font-semibold">Failed Queue Jobs ({failedJobs.total})</CardTitle>
                            <CardDescription className="text-xs">
                                Jobs that crashed or timed out before completing cleanly.
                            </CardDescription>
                        </div>
                        {canManage && failedJobs.total > 0 ? (
                            <div className="flex flex-wrap gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={busyKey !== null}
                                    onClick={() => runAction('retry-all', 'post', adminRoutes.jobsRetryAll())}
                                    className="h-8 text-xs"
                                >
                                    <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
                                    Retry All
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    disabled={busyKey !== null}
                                    onClick={() => runAction('flush', 'post', adminRoutes.jobsFlush())}
                                    className="h-8 text-xs text-destructive hover:text-destructive"
                                >
                                    <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                                    Clear All
                                </Button>
                            </div>
                        ) : null}
                    </CardHeader>
                    <CardContent className="p-0">
                        {failedJobs.total === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">No failed jobs in the queue.</div>
                        ) : (
                            <div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[780px] text-sm">
                                        <thead>
                                            <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                                <th className="px-6">Job</th>
                                                <th className="px-3">Queue</th>
                                                <th className="px-3">Failure Reason &amp; Suggested Fix</th>
                                                <th className="px-3">Failed At</th>
                                                <th className="px-6 text-right">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {failedJobs.items.map((job) => (
                                                <tr key={job.uuid} className="border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                                    <td className="px-6 py-3 align-top">
                                                        <p className="font-medium text-foreground">{job.jobName}</p>
                                                        <p className="font-mono text-[11px] text-muted-foreground">#{job.id}</p>
                                                    </td>
                                                    <td className="px-3 py-3 align-top text-xs text-muted-foreground">{job.queue}</td>
                                                    <td className="max-w-[380px] px-3 py-3 align-top text-xs">
                                                        <p className="font-medium text-destructive">{job.summary}</p>
                                                        {job.hint ? (
                                                            <p className="mt-1 rounded bg-[#FEF7EA] px-2 py-1 text-[11px] text-[#7A4B00]">
                                                                {job.hint}
                                                            </p>
                                                        ) : null}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 align-top text-xs tabular-nums text-muted-foreground">
                                                        {formatDateTimeWithSeconds(job.failedAt)}
                                                    </td>
                                                    <td className="px-6 py-3 text-right align-top">
                                                        <div className="inline-flex items-center gap-1.5">
                                                            <Button
                                                                type="button"
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() =>
                                                                    setTraceTarget({
                                                                        title: `${job.jobName} (#${job.id})`,
                                                                        subtitle: `Queue: ${job.queue} • Failed: ${formatDateTimeWithSeconds(job.failedAt)}`,
                                                                        body: job.exception,
                                                                        hint: job.hint,
                                                                    })
                                                                }
                                                                className="h-8 text-xs"
                                                            >
                                                                Trace
                                                            </Button>
                                                            {canManage ? (
                                                                <>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        disabled={busyKey !== null}
                                                                        onClick={() => runAction(`retry-${job.uuid}`, 'post', adminRoutes.jobsRetry(job.uuid))}
                                                                        aria-label="Retry job"
                                                                        className="h-8 w-8"
                                                                    >
                                                                        <RotateCcw className="h-3.5 w-3.5" />
                                                                    </Button>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon"
                                                                        disabled={busyKey !== null}
                                                                        onClick={() => runAction(`del-${job.uuid}`, 'delete', adminRoutes.jobsForget(job.uuid))}
                                                                        aria-label="Delete failed job"
                                                                        className="h-8 w-8 text-destructive"
                                                                    >
                                                                        <Trash2 className="h-3.5 w-3.5" />
                                                                    </Button>
                                                                </>
                                                            ) : null}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <AdminPagination
                                    page={failedJobs.page}
                                    pageSize={failedJobs.pageSize}
                                    totalItems={failedJobs.total}
                                    pageSizeOptions={[10, 20, 50]}
                                    onPageChange={(nextPage) => navigateParams({ failedPage: nextPage })}
                                    onPageSizeChange={(nextSize) => navigateParams({ failedPage: 1, failedPageSize: nextSize })}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 2. Sync Run Errors & Running Jobs */}
                <Card className="border-border shadow-none">
                    <CardHeader className="border-b border-border px-6 py-4">
                        <CardTitle className="font-heading text-base font-semibold">
                            Sync Run Errors &amp; In-Progress Logs ({syncIssues.total})
                        </CardTitle>
                        <CardDescription className="text-xs">
                            Full untruncated failure messages from Amazon SP-API sync runs with suggested fixes.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {syncIssues.total === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">No failed or stuck sync runs found.</div>
                        ) : (
                            <div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[780px] text-sm">
                                        <thead>
                                            <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                                <th className="px-6">Trigger</th>
                                                <th className="px-3">Status</th>
                                                <th className="px-3">Start Time</th>
                                                <th className="px-3">End Time</th>
                                                <th className="px-6">Exact Error &amp; Suggested Fix</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {syncIssues.items.map((row) => (
                                                <tr key={row.id} className="border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                                    <td className="px-6 py-3 align-top capitalize">{row.triggeredBy}</td>
                                                    <td className="px-3 py-3 align-top">
                                                        <Badge
                                                            className={
                                                                row.status === 'RUNNING'
                                                                    ? 'bg-[#FEF3DC] text-[#8A5A00]'
                                                                    : 'bg-[#FDECEC] text-destructive'
                                                            }
                                                        >
                                                            {row.status}
                                                        </Badge>
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 align-top text-xs tabular-nums text-muted-foreground">
                                                        {formatDateTimeWithSeconds(row.startedAt)}
                                                    </td>
                                                    <td className="whitespace-nowrap px-3 py-3 align-top text-xs tabular-nums text-muted-foreground">
                                                        {row.finishedAt ? formatDateTimeWithSeconds(row.finishedAt) : '—'}
                                                    </td>
                                                    <td className="px-6 py-3 align-top text-xs">
                                                        <p className="whitespace-pre-wrap text-foreground">{row.errorMessage}</p>
                                                        {row.hint ? (
                                                            <p className="mt-1.5 rounded bg-[#FEF7EA] px-2.5 py-1.5 text-[11px] text-[#7A4B00]">
                                                                {row.hint}
                                                            </p>
                                                        ) : null}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <AdminPagination
                                    page={syncIssues.page}
                                    pageSize={syncIssues.pageSize}
                                    totalItems={syncIssues.total}
                                    pageSizeOptions={[10, 20, 50]}
                                    onPageChange={(nextPage) => navigateParams({ syncPage: nextPage })}
                                    onPageSizeChange={(nextSize) => navigateParams({ syncPage: 1, syncPageSize: nextSize })}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 3. Pending Queue Jobs */}
                <Card className="border-border shadow-none">
                    <CardHeader className="border-b border-border px-6 py-4">
                        <CardTitle className="font-heading text-base font-semibold">Pending Queue Jobs ({pendingJobs.total})</CardTitle>
                        <CardDescription className="text-xs">
                            Jobs currently waiting in the database queue to be picked up by a worker.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="p-0">
                        {pendingJobs.total === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">Queue is empty — no pending jobs waiting.</div>
                        ) : (
                            <div>
                                <div className="overflow-x-auto">
                                    <table className="w-full min-w-[680px] text-sm">
                                        <thead>
                                            <tr className="h-10 border-b border-border bg-canvas text-left text-xs font-medium text-muted-foreground">
                                                <th className="px-6">Job</th>
                                                <th className="px-3">Queue</th>
                                                <th className="px-3 text-right">Attempts</th>
                                                <th className="px-3">State</th>
                                                <th className="px-6">Queued At</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {pendingJobs.items.map((job) => (
                                                <tr key={job.id} className="h-12 border-b border-border last:border-b-0 hover:bg-[#FAFBFA]">
                                                    <td className="px-6 font-medium">{job.jobName}</td>
                                                    <td className="px-3 text-xs text-muted-foreground">{job.queue}</td>
                                                    <td className="px-3 text-right tabular-nums">{job.attempts}</td>
                                                    <td className="px-3">
                                                        {job.reservedAt ? (
                                                            <Badge className="bg-[#E8F5EE] text-[#157A4A]">Running</Badge>
                                                        ) : job.isStuck ? (
                                                            <Badge className="bg-[#FEF3DC] text-[#8A5A00]">
                                                                <Clock className="mr-1 h-3 w-3" />
                                                                Waiting &gt;5m (Check Worker)
                                                            </Badge>
                                                        ) : (
                                                            <Badge className="bg-surface-muted text-muted-foreground">Queued</Badge>
                                                        )}
                                                    </td>
                                                    <td className="whitespace-nowrap px-6 text-xs tabular-nums text-muted-foreground">
                                                        {formatDateTimeWithSeconds(job.createdAt)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <AdminPagination
                                    page={pendingJobs.page}
                                    pageSize={pendingJobs.pageSize}
                                    totalItems={pendingJobs.total}
                                    pageSizeOptions={[10, 20, 50]}
                                    onPageChange={(nextPage) => navigateParams({ pendingPage: nextPage })}
                                    onPageSizeChange={(nextSize) => navigateParams({ pendingPage: 1, pendingPageSize: nextSize })}
                                />
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* 4. Recent Application Log Errors (Zero DB storage) */}
                <Card className="border-border shadow-none">
                    <CardHeader className="flex flex-row items-center justify-between border-b border-border px-6 py-4">
                        <div>
                            <CardTitle className="font-heading text-base font-semibold">Recent Laravel Log Errors</CardTitle>
                            <CardDescription className="text-xs">
                                Tail of <code>storage/logs/laravel.log</code> (reads directly from disk, stores 0 rows in database).
                            </CardDescription>
                        </div>
                        {canManage ? (
                            <Button asChild variant="outline" size="sm" className="h-8 text-xs">
                                <a href={adminRoutes.logViewer()} target="_blank" rel="noopener noreferrer">
                                    Full Log Viewer
                                    <ExternalLink className="ml-1.5 h-3.5 w-3.5" />
                                </a>
                            </Button>
                        ) : null}
                    </CardHeader>
                    <CardContent className="p-0">
                        {recentAppErrors.length === 0 ? (
                            <div className="p-8 text-center text-sm text-muted-foreground">No error entries in laravel.log.</div>
                        ) : (
                            <ul className="divide-y divide-border">
                                {recentAppErrors.map((err, idx) => (
                                    <li key={`${err.timestamp}-${idx}`} className="flex flex-col gap-1 px-6 py-3 text-xs sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex items-center gap-2">
                                                <Badge className="bg-[#FDECEC] text-[10px] text-destructive">{err.level}</Badge>
                                                <span className="font-mono text-[11px] text-muted-foreground">{err.timestamp}</span>
                                            </div>
                                            <p className="break-words font-mono text-[11px] text-foreground">{err.message}</p>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                <Dialog open={traceTarget !== null} onOpenChange={(open) => (!open ? setTraceTarget(null) : null)}>
                    <DialogContent className="max-w-3xl">
                        <DialogHeader>
                            <DialogTitle>{traceTarget?.title}</DialogTitle>
                            <DialogDescription>{traceTarget?.subtitle}</DialogDescription>
                        </DialogHeader>
                        {traceTarget?.hint ? (
                            <div className="rounded-lg border border-[#F3D19E] bg-[#FEF7EA] p-3 text-xs text-[#7A4B00]">
                                <strong>Suggested Fix:</strong> {traceTarget.hint}
                            </div>
                        ) : null}
                        <pre className="max-h-[420px] overflow-auto rounded-lg border border-border bg-canvas p-4 font-mono text-[11px] leading-relaxed text-foreground">
                            {traceTarget?.body}
                        </pre>
                    </DialogContent>
                </Dialog>
            </div>
        </AdminLayout>
    );
}
