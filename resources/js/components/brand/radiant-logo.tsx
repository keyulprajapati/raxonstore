import { cn } from '@/lib/utils';

interface RadiantLogoProps {
    brandName?: string;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'default' | 'on-dark';
    className?: string;
}

export function RadiantLogo({ brandName = 'Radiant', size = 'md', variant = 'default', className }: RadiantLogoProps) {
    const sizeStyles = {
        sm: 'px-2.5 py-1 text-sm tracking-[0.12em]',
        md: 'px-3.5 py-1.5 text-base sm:text-[17px] tracking-[0.14em]',
        lg: 'px-4 py-2 text-lg sm:text-xl tracking-[0.14em]',
    }[size];

    const bracketStyles = {
        sm: 'h-2 w-2',
        md: 'h-2.5 w-2.5',
        lg: 'h-3 w-3',
    }[size];

    const dark = variant === 'on-dark';

    return (
        <span
            className={cn(
                'relative inline-flex items-center font-heading font-extrabold uppercase select-none',
                dark ? 'text-cream' : 'text-foreground',
                sizeStyles,
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    'pointer-events-none absolute top-0 left-0 border-t-2 border-l-2',
                    bracketStyles,
                    dark ? 'border-[#9ccc65]' : 'border-primary',
                )}
            />
            <span>{brandName}</span>
            <span
                aria-hidden="true"
                className={cn(
                    'pointer-events-none absolute right-0 bottom-0 border-r-2 border-b-2',
                    bracketStyles,
                    dark ? 'border-[#9ccc65]' : 'border-primary',
                )}
            />
        </span>
    );
}
