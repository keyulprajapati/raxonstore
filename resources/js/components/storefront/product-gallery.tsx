import { ChevronLeft, ChevronRight, Expand, Package, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { optimizeImageUrl } from '@/lib/images';
import { cn } from '@/lib/utils';

interface GalleryImage {
    url: string;
    alt?: string;
}

interface ProductGalleryProps {
    thumbnailUrl: string;
    images: GalleryImage[];
    productName: string;
}

export function ProductGallery({ thumbnailUrl, images, productName }: ProductGalleryProps) {
    const allImages: GalleryImage[] = [];
    const seen = new Set<string>();

    if (thumbnailUrl) {
        seen.add(thumbnailUrl);
        allImages.push({ url: thumbnailUrl, alt: productName });
    }
    for (const img of images) {
        if (img.url && !seen.has(img.url)) {
            seen.add(img.url);
            allImages.push(img);
        }
    }

    const [activeIndex, setActiveIndex] = useState(0);
    const [lightboxOpen, setLightboxOpen] = useState(false);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const count = allImages.length;

    useEffect(() => {
        if (!lightboxOpen) return;
        const previous = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previous;
        };
    }, [lightboxOpen]);

    if (count === 0) {
        return (
            <div className="bg-cream-deep grid aspect-square place-items-center rounded-[var(--radius-card)]">
                <Package className="text-sage size-16" strokeWidth={2} />
                <span className="sr-only">No image yet for {productName}</span>
            </div>
        );
    }

    const current = allImages[activeIndex] || allImages[0];
    const step = (delta: number) => setActiveIndex((i) => (i + delta + count) % count);

    function openLightbox() {
        setLightboxOpen(true);
        dialogRef.current?.showModal();
    }

    return (
        <div className="flex w-full min-w-0 flex-col gap-2 lg:sticky lg:top-[calc(var(--header-h)+1rem)] lg:mx-auto lg:max-w-[max(22rem,calc(100dvh-16rem))] lg:self-start">
            <div className="border-line bg-card-soft relative aspect-square overflow-hidden rounded-[var(--radius-card)] border card-media">
                <img
                    src={optimizeImageUrl(current.url, 900)}
                    alt={current.alt || productName}
                    fetchPriority="high"
                    decoding="async"
                    className="h-full w-full object-contain p-4 mix-blend-multiply"
                />

                <button
                    type="button"
                    onClick={openLightbox}
                    aria-label={`View ${productName} images full screen`}
                    className="focus-visible:outline-forest absolute inset-0 z-10 cursor-zoom-in focus-visible:outline-4 focus-visible:-outline-offset-4"
                >
                    <span
                        aria-hidden="true"
                        className="text-forest absolute right-2 bottom-2 grid size-9 place-items-center rounded-full bg-cream/90 shadow"
                    >
                        <Expand className="size-4" />
                    </span>
                </button>
            </div>

            {count > 1 ? (
                <ul className="flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {allImages.map((img, i) => (
                        <li key={`${img.url}-${i}`} className="shrink-0">
                            <button
                                type="button"
                                onClick={() => setActiveIndex(i)}
                                aria-label={`Show image ${i + 1} of ${count}`}
                                aria-current={activeIndex === i ? 'true' : undefined}
                                className={cn(
                                    'relative block size-18 cursor-pointer overflow-hidden rounded-xl border-2 bg-cream-deep p-1 md:size-20',
                                    activeIndex === i ? 'border-forest' : 'border-transparent hover:border-sage',
                                )}
                            >
                                <img
                                    src={optimizeImageUrl(img.url, 160)}
                                    alt=""
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-full object-contain mix-blend-multiply"
                                />
                            </button>
                        </li>
                    ))}
                </ul>
            ) : null}

            <dialog
                ref={dialogRef}
                aria-label={`${productName} images`}
                onClose={() => setLightboxOpen(false)}
                onClick={(e) => e.target === dialogRef.current && dialogRef.current?.close()}
                onKeyDown={(e) => {
                    if (count < 2) return;
                    if (e.key === 'ArrowLeft') step(-1);
                    if (e.key === 'ArrowRight') step(1);
                }}
                className="m-0 h-dvh max-h-none w-dvw max-w-none bg-transparent p-0 backdrop:bg-black/90"
            >
                {lightboxOpen && current ? (
                    <div className="absolute inset-0 flex items-center justify-center p-3 md:p-10">
                        <img
                            src={current.url}
                            alt={current.alt || productName}
                            className="max-h-full max-w-full object-contain"
                        />
                    </div>
                ) : null}

                <button
                    type="button"
                    onClick={() => dialogRef.current?.close()}
                    aria-label="Close full screen view"
                    className="absolute top-3 right-3 grid size-11 place-items-center rounded-full bg-cream/90 text-black shadow focus-visible:outline-4 focus-visible:outline-white"
                >
                    <X aria-hidden="true" className="size-5" />
                </button>

                {count > 1 ? (
                    <>
                        <button
                            type="button"
                            onClick={() => step(-1)}
                            aria-label="Previous image"
                            className="absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-cream/90 text-black shadow focus-visible:outline-4 focus-visible:outline-white"
                        >
                            <ChevronLeft aria-hidden="true" className="size-6" />
                        </button>
                        <button
                            type="button"
                            onClick={() => step(1)}
                            aria-label="Next image"
                            className="absolute top-1/2 right-3 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-cream/90 text-black shadow focus-visible:outline-4 focus-visible:outline-white"
                        >
                            <ChevronRight aria-hidden="true" className="size-6" />
                        </button>
                        <p
                            aria-live="polite"
                            className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-sm bg-black/60 px-3 py-1 text-sm text-white"
                        >
                            {activeIndex + 1} / {count}
                        </p>
                    </>
                ) : null}
            </dialog>
        </div>
    );
}
