import { Globe } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SeoSerpPreviewCardProps {
    cleanBaseUrl: string;
    path: string;
    seoTitle: string;
    seoDescription: string;
}

export function SeoSerpPreviewCard({ cleanBaseUrl, path, seoTitle, seoDescription }: SeoSerpPreviewCardProps) {
    return (
        <Card className="border-border shadow-none">
            <CardHeader className="border-b border-border bg-canvas px-4 py-2.5">
                <CardTitle className="font-heading text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Real-Time Google SERP Preview ({path})
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 p-4">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Globe className="h-3.5 w-3.5 text-primary" />
                    <span>
                        {cleanBaseUrl}
                        {path}
                    </span>
                </div>
                <p className="line-clamp-1 text-[17px] font-medium text-[#1a0dab]">{seoTitle}</p>
                <p className="line-clamp-2 text-xs leading-relaxed text-[#4d5156]">{seoDescription}</p>
            </CardContent>
        </Card>
    );
}
