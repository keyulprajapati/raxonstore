import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export type ScrollAnimationVariant = 'fade-up' | 'fade-in' | 'scale-up' | 'slide-left' | 'slide-right';

interface AnimateOnScrollProps {
    children: React.ReactNode;
    className?: string;
    delayMs?: number;
    variant?: ScrollAnimationVariant;
    immediate?: boolean;
}

const HIDDEN_STATE: Record<ScrollAnimationVariant, string> = {
    'fade-up': 'opacity-0 translate-y-4',
    'fade-in': 'opacity-0',
    'scale-up': 'opacity-0 scale-[0.96] translate-y-2',
    'slide-left': 'opacity-0 -translate-x-5',
    'slide-right': 'opacity-0 translate-x-5',
};

const VISIBLE_STATE = 'opacity-100 translate-x-0 translate-y-0 scale-100';

export function AnimateOnScroll({
    children,
    className,
    delayMs = 0,
    variant = 'fade-up',
    immediate = false,
}: AnimateOnScrollProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (typeof window === 'undefined') return;

        const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (prefersReduced || immediate) {
            const frame = requestAnimationFrame(() => setVisible(true));
            return () => cancelAnimationFrame(frame);
        }

        const el = ref.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        setVisible(true);
                        observer.disconnect();
                        break;
                    }
                }
            },
            { threshold: 0.05, rootMargin: '0px 0px -16px 0px' },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [immediate]);

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${delayMs}ms` }}
            className={cn(
                'transition-[opacity,transform] duration-600 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none motion-reduce:transform-none motion-reduce:opacity-100',
                visible ? VISIBLE_STATE : HIDDEN_STATE[variant],
                className,
            )}
        >
            {children}
        </div>
    );
}
