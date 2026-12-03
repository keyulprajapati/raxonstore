import type { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <Card className="border-dashed shadow-xs">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                {icon ? <div className="mb-3 text-muted-foreground">{icon}</div> : null}
                <p className="text-sm font-medium text-foreground">{title}</p>
                {description ? <p className="mt-1 max-w-md text-xs text-muted-foreground">{description}</p> : null}
                {action ? <div className="mt-4">{action}</div> : null}
            </CardContent>
        </Card>
    );
}
