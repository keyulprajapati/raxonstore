import { Package } from 'lucide-react';
import { useState } from 'react';
import { optimizeImageUrl } from '@/lib/images';
import { cn } from '@/lib/utils';

interface AdminProductThumbProps {
    src?: string | null;
    alt: string;
    size?: number;
    className?: string;
}

export function AdminProductThumb({ src, alt, size = 120, className }: AdminProductThumbProps) {
    const [failed, setFailed] = useState(false);
    const resolved = src && src !== '/images/placeholder-product.png' ? optimizeImageUrl(src, size) : '';

    return (
        <span
            className={cn(
                'flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-canvas',
                className,
            )}
        >
            {resolved && !failed ? (
                <img
                    src={resolved}
                    alt={alt}
                    loading="lazy"
                    decoding="async"
                    onError={() => setFailed(true)}
                    className="h-full w-full object-contain p-0.5 mix-blend-multiply"
                />
            ) : (
                <Package aria-hidden="true" className="h-4 w-4 text-muted-foreground/60" />
            )}
        </span>
    );
}
