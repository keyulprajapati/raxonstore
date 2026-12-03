import { Link } from '@inertiajs/react';
import { ArrowRight, Package } from 'lucide-react';
import { AmazonBrandIcon, FlipkartBrandIcon } from '@/components/brand/marketplace-icons';

export interface ProductCardData {
    id: string;
    name: string;
    slug: string;
    shortDescription: string;
    amazonUrl: string | null;
    flipkartUrl: string | null;
    thumbnailUrl: string;
    isFeatured?: boolean;
    category?: { name: string; slug: string } | null;
}

interface ProductCardProps {
    product: ProductCardData;
    isPreview?: boolean;
    headingLevel?: 'h2' | 'h3';
}

function MarketplaceAction({
    marketplace,
    href,
    itemName,
    showWhenMissing,
    isPreview,
}: {
    marketplace: 'amazon' | 'flipkart';
    href: string;
    itemName: string;
    showWhenMissing: boolean;
    isPreview: boolean;
}) {
    const sizing = 'h-8 min-h-8 w-full px-2.5 text-xs whitespace-nowrap rounded-lg';
    const label = marketplace === 'amazon' ? 'Shop on Amazon' : 'Shop on Flipkart';
    const missingLabel = marketplace === 'amazon' ? 'Not on Amazon' : 'Not on Flipkart';

    if (!href) {
        if (!showWhenMissing) return null;
        return (
            <span
                role="link"
                aria-disabled="true"
                className={`btn border-forest/25 border-dashed bg-cream text-[#55524e] ${sizing} pointer-events-none cursor-not-allowed`}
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
            target={isPreview ? undefined : '_blank'}
            rel={isPreview ? undefined : 'noopener noreferrer sponsored'}
            className={`btn ${marketplace === 'amazon' ? 'btn-amazon' : 'btn-flipkart'} ${sizing} shadow-xs`}
        >
            {marketplace === 'amazon' ? <AmazonBrandIcon /> : <FlipkartBrandIcon />}
            <span>
                {label}
                <span className="sr-only">: {itemName} (opens in a new tab)</span>
            </span>
        </a>
    );
}

export function ProductCard({ product, isPreview = false, headingLevel = 'h3' }: ProductCardProps) {
    const amazonUrl = product.amazonUrl?.trim() || '';
    const flipkartUrl = product.flipkartUrl?.trim() || '';
    const hasAnyLink = Boolean(amazonUrl || flipkartUrl);

    const detailHref = isPreview ? '#' : `/products/${product.slug}`;
    const amazonHref = isPreview ? (amazonUrl ? '#' : '') : amazonUrl ? `/go/${product.slug}?platform=amazon` : '';
    const flipkartHref = isPreview ? (flipkartUrl ? '#' : '') : flipkartUrl ? `/go/${product.slug}?platform=flipkart` : '';
    const Heading = headingLevel;

    return (
        <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-card)] transition-all duration-300 hover:-translate-y-1 hover:border-forest/30 hover:shadow-[var(--shadow-lift)]">
            <div className="border-line/70 relative aspect-square overflow-hidden border-b card-media">
                {product.thumbnailUrl ? (
                    <img
                        src={product.thumbnailUrl}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                    />
                ) : (
                    <Package aria-hidden="true" className="text-sage absolute inset-0 m-auto size-12" strokeWidth={2} />
                )}
                {product.isFeatured ? (
                    <span className="bg-forest/95 absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs backdrop-blur-xs">
                        Featured
                    </span>
                ) : null}
            </div>

            <div className="flex flex-1 flex-col gap-2 p-3.5">
                {product.category ? (
                    <p className="text-leaf-ink inline-flex w-fit items-center rounded-full bg-accent/70 px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase">
                        {product.category.name}
                    </p>
                ) : null}

                <Heading className="text-charcoal text-[15px] leading-snug font-semibold">
                    <Link href={detailHref} className="hover:text-forest line-clamp-2 after:absolute after:inset-0 hover:underline">
                        {product.name}
                    </Link>
                </Heading>

                {product.shortDescription ? (
                    <p className="text-muted line-clamp-2 min-h-9 text-xs leading-relaxed">{product.shortDescription}</p>
                ) : null}

                <span
                    aria-hidden="true"
                    className="text-forest -mt-0.5 inline-flex items-center gap-1 text-xs font-semibold group-hover:underline"
                >
                    Read more
                    <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                </span>

                <div className="relative z-10 mt-auto flex flex-col gap-1.5 pt-2">
                    <MarketplaceAction
                        marketplace="amazon"
                        href={amazonHref}
                        itemName={product.name}
                        showWhenMissing={hasAnyLink}
                        isPreview={isPreview}
                    />
                    <MarketplaceAction
                        marketplace="flipkart"
                        href={flipkartHref}
                        itemName={product.name}
                        showWhenMissing={hasAnyLink}
                        isPreview={isPreview}
                    />
                    {!hasAnyLink ? (
                        <p className="bg-cream-deep text-muted rounded-xl px-2 py-2 text-center text-xs font-medium">
                            Coming soon to Amazon and Flipkart
                        </p>
                    ) : null}
                </div>
            </div>
        </article>
    );
}
