import { ChevronDown } from 'lucide-react';
import { AnimateOnScroll } from '@/components/storefront/animate-on-scroll';
import { SectionHeading } from '@/components/storefront/sections-shared';

const DEFAULT_FAQS = [
    {
        id: 'faq-1',
        question: 'Where can I buy Radiant products?',
        answer:
            'Radiant products are sold through our official listings on Amazon India and Flipkart. Choose any item and tap Shop on Amazon or Shop on Flipkart to open the verified marketplace listing in a new tab.',
    },
    {
        id: 'faq-2',
        question: 'How do delivery, warranty, and returns work?',
        answer:
            'Amazon or Flipkart handles checkout, delivery timelines, tracking, and return windows. Please check the marketplace product page for delivery availability to your pin code and exact return coverage.',
    },
    {
        id: 'faq-3',
        question: 'Do the tables and wall desks require complicated assembly?',
        answer:
            'Our portable laptop tables and foldable wall desks are engineered for straightforward DIY setup with included mounting or assembly hardware.',
    },
    {
        id: 'faq-4',
        question: 'Where can I verify dimensions and specifications?',
        answer:
            'Every product detail page includes key highlights and a specifications table covering dimensions, materials, and ideal room usage, alongside full details on the marketplace listing.',
    },
];

export function FaqSection({ brandName = 'Radiant' }: { brandName?: string }) {
    const items = DEFAULT_FAQS.map((item) => ({
        ...item,
        question: item.question.replace(/Radiant/g, brandName),
        answer: item.answer.replace(/Radiant/g, brandName),
    }));

    const faqJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: items.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
                '@type': 'Answer',
                text: item.answer,
            },
        })),
    };

    return (
        <section id="faq" aria-labelledby="faq-title" className="bg-cream-deep py-8 md:py-10">
            <div className="mx-auto w-full max-w-3xl px-3 md:px-4">
                <SectionHeading id="faq-title" heading="Questions, answered." />
                <div className="divide-forest/20 border-forest/20 divide-y rounded-[var(--radius-card)] border bg-transparent">
                    {items.map((item, idx) => (
                        <AnimateOnScroll key={item.id} delayMs={idx * 65}>
                            <details className="group border-l-4 border-l-transparent transition-colors open:border-l-leaf-ink open:bg-card-soft [&_summary::-webkit-details-marker]:hidden">
                                <summary className="text-forest group-open:font-semibold flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium">
                                    <span>{item.question}</span>
                                    <ChevronDown
                                        aria-hidden="true"
                                        strokeWidth={2}
                                        className="size-5 shrink-0 transition-transform group-open:rotate-180"
                                    />
                                </summary>
                                <p className="text-charcoal/85 border-forest/20 border-t px-4 pt-3 pb-4">{item.answer}</p>
                            </details>
                        </AnimateOnScroll>
                    ))}
                </div>
            </div>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        </section>
    );
}
