import { useEffect, useState, type RefObject } from 'react';

/**
 * Compute CSS animation duration (in seconds) from half the duplicated track's width
 * so horizontal marquees scroll at a constant pixels-per-second speed regardless of item count.
 */
export function useMarqueeDuration(
    trackRef: RefObject<HTMLElement | null>,
    pxPerSecond = 38,
    dependencyKey?: number | string,
): number {
    const [duration, setDuration] = useState(44);

    useEffect(() => {
        const el = trackRef.current;
        if (!el) return;

        const update = () => {
            const halfWidth = el.scrollWidth / 2;
            if (halfWidth > 0) {
                setDuration(Math.max(12, Math.round(halfWidth / pxPerSecond)));
            }
        };

        update();

        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(update);
        observer.observe(el);
        return () => observer.disconnect();
    }, [trackRef, pxPerSecond, dependencyKey]);

    return duration;
}
