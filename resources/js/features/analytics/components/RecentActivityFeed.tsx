import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { ActivityLogItem } from '../types';

export function RecentActivityFeed({ activities }: { activities: ActivityLogItem[] }) {
    return (
        <Card className="border-border shadow-none lg:col-span-5">
            <CardHeader className="border-b border-border px-4 py-3.5">
                <CardTitle className="font-heading text-[15px] font-semibold">Recent Admin Activity</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
                {activities.length === 0 ? (
                    <p className="text-xs text-muted-foreground">No recent admin changes recorded yet.</p>
                ) : (
                    <ul className="space-y-3">
                        {activities.map((activity) => (
                            <li
                                key={activity.id}
                                className="flex items-start justify-between gap-3 border-b border-border pb-2.5 last:border-b-0 last:pb-0"
                            >
                                <div className="min-w-0">
                                    <p className="text-xs font-medium text-foreground">{activity.summary}</p>
                                    <p className="text-[11px] text-muted-foreground">
                                        {activity.action} • {activity.entity}
                                    </p>
                                </div>
                                <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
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
