import { Head } from '@inertiajs/react';
import type { SeoMetadata } from '@/types';

export function SeoHead({ seo }: { seo: SeoMetadata }) {
    return (
        <Head title={seo.title}>
            <meta name="description" content={seo.description} />
            {seo.keywords ? <meta name="keywords" content={seo.keywords} /> : null}
            {seo.robots ? <meta name="robots" content={seo.robots} /> : null}
            {seo.canonical ? <link rel="canonical" href={seo.canonical} /> : null}
            <meta property="og:type" content="website" />
            <meta property="og:title" content={seo.ogTitle || seo.title} />
            <meta property="og:description" content={seo.ogDescription || seo.description} />
            {seo.siteName ? <meta property="og:site_name" content={seo.siteName} /> : null}
            {seo.canonical ? <meta property="og:url" content={seo.canonical} /> : null}
            {seo.ogImage ? <meta property="og:image" content={seo.ogImage} /> : null}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={seo.ogTitle || seo.title} />
            <meta name="twitter:description" content={seo.ogDescription || seo.description} />
            {seo.ogImage ? <meta name="twitter:image" content={seo.ogImage} /> : null}
            {seo.twitterHandle ? <meta name="twitter:creator" content={seo.twitterHandle} /> : null}
        </Head>
    );
}
