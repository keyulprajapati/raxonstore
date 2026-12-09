import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ActivityLogItem } from '../types';

function formatActivityMeta(action: string, entity: string): string {
    const cleanAction = action.toUpperCase();
    const cleanEntity = entity.toUpperCase();
    if (cleanAction === 'LOGIN') return 'Sign-in';
    const actionLabel = cleanAction.charAt(0) + cleanAction.slice(1).toLowerCase();
    const entityLabel = cleanEntity.charAt(0) + cleanEntity.slice(1).toLowerCase();
    return `${actionLabel} · ${entityLabel}`;
}

export function RecentActivityFeed({ activities }: { activities: ActivityLogItem[] }) {
    return (
        <Card className="flex h-full flex-col border-border shadow-none lg:col-span-5">
            <CardHeader className="border-b border-border px-6 py-4">
                <CardTitle className="font-heading text-base font-semibold">Recent Admin Activity</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 p-6">
                {activities.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No recent admin changes recorded yet.</p>
                ) : (
                    <ul className="divide-y divide-border">
                        {activities.map((activity) => (
                            <li key={activity.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                                <div className="min-w-0 space-y-1">
                                    <p className="truncate text-sm font-medium text-foreground">{activity.summary}</p>
                                    <Badge className="rounded-full bg-surface-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground">
                                        {formatActivityMeta(activity.action, activity.entity)}
                                    </Badge>
                                </div>
                                <span className="shrink-0 pt-0.5 text-xs text-muted-foreground tabular-nums">
                                    {new Date(activity.createdAt).toLocaleDateString('en-IN', {
                                        day: '2-digit',
                                        month: 'short',
                                    })}
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    );
}
