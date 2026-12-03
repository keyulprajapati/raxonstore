import { Link } from '@inertiajs/react';
import { Check, ChevronRight } from 'lucide-react';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { ProductCard } from '@/components/storefront/product-card';
import { ProductGallery } from '@/components/storefront/product-gallery';
import { SeoHead } from '@/components/storefront/seo-head';
import { ShareButtons } from '@/components/storefront/share-buttons';
import { ProductMarketplaceCta, type ExplorerProduct, type ProductDetailItem } from '@/features/catalog';
import { StorefrontLayout } from '@/layouts/StorefrontLayout';
import { storefrontRoutes } from '@/lib/routes';
import type { SeoMetadata } from '@/types';

interface ProductShowProps {
    seo: SeoMetadata;
    brandName: string;
    siteUrl: string;
    product: ProductDetailItem;
    related: ExplorerProduct[];
}

function toAbsolute(siteUrl: string, pathOrUrl: string): string {
    const base = siteUrl.replace(/\/+$/, '');
    if (!pathOrUrl) return base;
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    return `${base}${pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`}`;
}

export default function ProductShow({ seo, brandName, siteUrl, product, related }: ProductShowProps) {
    const hasAmazon = Boolean(product.amazonUrl?.trim());
    const hasFlipkart = Boolean(product.flipkartUrl?.trim());
    const hasAnyLink = hasAmazon || hasFlipkart;

    const amazonHref = hasAmazon ? storefrontRoutes.redirect(product.slug, 'amazon') : '';
    const flipkartHref = hasFlipkart ? storefrontRoutes.redirect(product.slug, 'flipkart') : '';
    const shareUrl = toAbsolute(siteUrl, storefrontRoutes.productShow(product.slug));

    const jsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.seoDescription || product.shortDescription || product.description,
        sku: product.sku || undefined,
        image: [toAbsolute(siteUrl, product.thumbnailUrl), ...product.images.map((i) => toAbsolute(siteUrl, i.url))],
        brand: { '@type': 'Brand', name: brandName },
    };

    return (
        <StorefrontLayout>
            <SeoHead seo={seo} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

            <nav aria-label="Breadcrumb" className="container-lf pt-4">
                <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
                    <li className="flex items-center gap-1">
                        <Link href={storefrontRoutes.home()} className="hover:text-forest -mx-1 -my-1.5 inline-flex min-h-11 items-center px-1 py-1.5 hover:underline">
                            Home
                        </Link>
                        <ChevronRight aria-hidden="true" strokeWidth={2} className="size-4" />
                    </li>
                    <li className="flex items-center gap-1">
                        <Link href={storefrontRoutes.products()} className="hover:text-forest -mx-1 -my-1.5 inline-flex min-h-11 items-center px-1 py-1.5 hover:underline">
                            Products
                        </Link>
                        <ChevronRight aria-hidden="true" strokeWidth={2} className="size-4" />
                    </li>
                    {product.category ? (
                        <li className="flex items-center gap-1">
                            <Link
                                href={`${storefrontRoutes.products()}?category=${product.category.slug}`}
                                className="hover:text-forest -mx-1 -my-1.5 inline-flex min-h-11 items-center px-1 py-1.5 hover:underline"
                            >
                                {product.category.name}
                            </Link>
                            <ChevronRight aria-hidden="true" strokeWidth={2} className="size-4" />
                        </li>
                    ) : null}
                    <li>
                        <span aria-current="page" className="line-clamp-1 font-medium text-charcoal">
                            {product.name}
                        </span>
                    </li>
                </ol>
            </nav>

            <article className="container-lf grid gap-6 py-5 lg:grid-cols-2 lg:gap-8 lg:py-5">
                <AnimateOnScroll variant="slide-left" immediate>
                    <ProductGallery thumbnailUrl={product.thumbnailUrl} images={product.images} productName={product.name} />
                </AnimateOnScroll>

                <AnimateOnScroll variant="slide-right" immediate delayMs={60} className="flex flex-col gap-4 lg:gap-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <p className="eyebrow">{product.category?.name || brandName}</p>
                        {product.sku ? <span className="bg-cream-deep border-line rounded border px-2 py-0.5 font-mono text-xs text-muted">SKU: {product.sku}</span> : null}
                    </div>

                    <h1 className="font-display text-forest text-2xl leading-tight font-bold md:text-3xl xl:text-[2rem]">{product.name}</h1>

                    {product.shortDescription ? <p className="text-lg text-charcoal/90">{product.shortDescription}</p> : null}

                    <p className="text-sm text-muted">Check live price &amp; offers on Amazon or Flipkart.</p>

                    {hasAnyLink ? (
                        <div className="grid gap-2 sm:grid-cols-2">
                            <ProductMarketplaceCta marketplace="amazon" href={amazonHref} itemName={product.name} size="lg" />
                            <ProductMarketplaceCta marketplace="flipkart" href={flipkartHref} itemName={product.name} size="lg" />
                        </div>
                    ) : (
                        <p className="bg-cream-deep rounded-xl px-3 py-2 text-sm text-muted">Coming soon to Amazon and Flipkart. Check back shortly.</p>
                    )}

                    <ShareButtons url={shareUrl} title={product.name} />

                    {product.highlights.length > 0 ? (
                        <section aria-labelledby="highlights-title" className="bg-card-soft rounded-[var(--radius-card)] border border-line p-4">
                            <h2 id="highlights-title" className="text-leaf-ink text-sm font-semibold tracking-[0.15em] uppercase">
                                Highlights
                            </h2>
                            <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                                {product.highlights.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2 text-sm">
                                        <Check aria-hidden="true" strokeWidth={2} className="text-leaf mt-0.5 size-4 shrink-0" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    ) : null}
                </AnimateOnScroll>
            </article>

            {product.description || product.specifications.length > 0 ? (
                <section aria-label="Product details" className="bg-cream-deep py-8">
                    <div className="container-lf grid gap-6 lg:grid-cols-[3fr_2fr]">
                        <AnimateOnScroll variant="fade-up">
                            <h2 className="heading-display text-2xl md:text-3xl">About this product</h2>
                            <div className="prose-lf mt-3 whitespace-pre-line">{product.description || product.shortDescription}</div>
                        </AnimateOnScroll>

                        {product.specifications.length > 0 ? (
                            <AnimateOnScroll variant="fade-up" delayMs={90}>
                                <h2 className="heading-display text-2xl md:text-3xl">Specifications</h2>
                                <table className="border-line mt-3 w-full border-collapse border text-sm">
                                    <tbody>
                                        {product.specifications.map((spec, idx) => (
                                            <tr key={idx}>
                                                <th scope="row" className="border-line text-forest bg-cream w-2/5 border px-3 py-2 text-left align-top font-medium">
                                                    {spec.label}
                                                </th>
                                                <td className="border-line bg-cream-deep border px-3 py-2 align-top">{spec.value}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </AnimateOnScroll>
                        ) : null}
                    </div>
                </section>
            ) : null}

            {related.length > 0 ? (
                <section aria-labelledby="related-title" className="bg-cream py-8">
                    <div className="container-lf">
                        <AnimateOnScroll variant="fade-up">
                            <h2 id="related-title" className="heading-display mb-4 text-2xl md:text-3xl">
                                You may also like
                            </h2>
                        </AnimateOnScroll>
                        <ul className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4">
                            {related.map((item, idx) => (
                                <li key={item.id} className="h-full">
                                    <AnimateOnScroll variant="scale-up" delayMs={idx * 65} className="h-full">
                                        <ProductCard product={item} />
                                    </AnimateOnScroll>
                                </li>
                            ))}
                        </ul>
                    </div>
                </section>
            ) : null}

            {hasAnyLink ? (
                <>
                    <div aria-hidden="true" className="h-20 lg:hidden [@media(max-height:500px)]:hidden" />
                    <div
                        data-sticky-buy=""
                        className="border-line bg-cream/95 fixed inset-x-0 bottom-0 z-30 border-t px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:hidden [@media(max-height:500px)]:hidden"
                    >
                        <p className="sr-only">Buy {product.name}</p>
                        <div className="flex gap-2 [&>*]:flex-1">
                            <ProductMarketplaceCta marketplace="amazon" href={amazonHref} itemName={product.name} size="md" />
                            <ProductMarketplaceCta marketplace="flipkart" href={flipkartHref} itemName={product.name} size="md" />
                        </div>
                    </div>
                </>
            ) : null}
        </StorefrontLayout>
    );
}
