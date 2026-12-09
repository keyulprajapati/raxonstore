import { AmazonBrandIcon } from '@/components/brand/marketplace-icons';

interface ProductMarketplaceCtaProps {
    marketplace?: 'amazon';
    href: string;
    itemName: string;
    size?: 'md' | 'lg';
}

export function ProductMarketplaceCta({ href, itemName, size = 'lg' }: ProductMarketplaceCtaProps) {
    const sizing = size === 'lg' ? 'h-9 min-h-9 px-3.5 text-xs whitespace-nowrap' : 'h-8 min-h-8 w-full px-2.5 text-xs whitespace-nowrap';
    const label = 'Shop on Amazon';
    const missingLabel = size === 'lg' ? 'Not available on Amazon' : 'Not on Amazon';

    if (!href) {
        return (
            <span
                role="link"
                aria-disabled="true"
                className={`btn border-forest/30 border-dashed bg-cream text-[#55524e] ${sizing} pointer-events-none cursor-not-allowed`}
            >
                <AmazonBrandIcon />
                <span>
                    {missingLabel}
                    <span className="sr-only"> for {itemName}</span>
                </span>
            </span>
        );
    }

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className={`btn btn-amazon ${sizing}`}
        >
            <AmazonBrandIcon />
            <span>
                {label}
                <span className="sr-only">: {itemName} (opens in a new tab)</span>
            </span>
        </a>
    );
}
