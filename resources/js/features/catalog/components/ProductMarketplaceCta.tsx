import { AmazonBrandIcon, FlipkartBrandIcon } from '@/components/brand/marketplace-icons';

interface ProductMarketplaceCtaProps {
    marketplace: 'amazon' | 'flipkart';
    href: string;
    itemName: string;
    size?: 'md' | 'lg';
}

export function ProductMarketplaceCta({ marketplace, href, itemName, size = 'lg' }: ProductMarketplaceCtaProps) {
    const sizing = size === 'lg' ? 'h-9 min-h-9 px-3.5 text-xs whitespace-nowrap' : 'h-8 min-h-8 w-full px-2.5 text-xs whitespace-nowrap';
    const platformLabel = marketplace === 'amazon' ? 'Amazon' : 'Flipkart';
    const label = `Shop on ${platformLabel}`;
    const missingLabel = size === 'lg' ? `Not available on ${platformLabel}` : `Not on ${platformLabel}`;

    if (!href) {
        return (
            <span
                role="link"
                aria-disabled="true"
                className={`btn border-forest/30 border-dashed bg-cream text-[#55524e] ${sizing} pointer-events-none cursor-not-allowed`}
            >
                {marketplace === 'amazon' ? <AmazonBrandIcon /> : <FlipkartBrandIcon />}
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
            className={`btn ${marketplace === 'amazon' ? 'btn-amazon' : 'btn-flipkart'} ${sizing}`}
        >
            {marketplace === 'amazon' ? <AmazonBrandIcon /> : <FlipkartBrandIcon />}
            <span>
                {label}
                <span className="sr-only">: {itemName} (opens in a new tab)</span>
            </span>
        </a>
    );
}
