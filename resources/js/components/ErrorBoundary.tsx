import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
    children: ReactNode;
    fallbackTitle?: string;
}

interface ErrorBoundaryState {
    hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    public state: ErrorBoundaryState = { hasError: false };

    public static getDerivedStateFromError(): ErrorBoundaryState {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, info: ErrorInfo): void {
        if (import.meta.env.DEV) {
            console.error('UI ErrorBoundary caught an error:', error, info);
        }
    }

    public render(): ReactNode {
        if (this.state.hasError) {
            return (
                <div className="mx-auto my-8 max-w-md rounded-xl border border-border bg-white p-6 text-center shadow-sm">
                    <h2 className="font-heading text-base font-semibold text-foreground">
                        {this.props.fallbackTitle || 'Something went wrong'}
                    </h2>
                    <p className="mt-2 text-xs text-muted-foreground">
                        An unexpected rendering error occurred. Reload the view to recover cleanly.
                    </p>
                    <Button
                        type="button"
                        size="sm"
                        className="mt-4"
                        onClick={() => this.setState({ hasError: false })}
                    >
                        Try again
                    </Button>
                </div>
            );
        }

        return this.props.children;
    }
}
