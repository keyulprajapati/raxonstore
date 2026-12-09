const AMAZON_IMAGE_RE =
    /^(https:\/\/(?:m\.media-amazon|images-na\.ssl-images-amazon|images-eu\.ssl-images-amazon)\.com\/images\/I\/[^/.]+)(?:\._[^/]+_)?\.(jpg|jpeg|png|webp)(\?.*)?$/i;

/**
 * Resize Amazon CDN image URLs using Amazon's `_AC_SL{size}_QL80_` modifier so small cards,
 * marquee chips, and dropdowns do not download full-resolution source images.
 */
export function optimizeImageUrl(url: string | null | undefined, maxDimension: number): string {
    if (!url) return '';
    const trimmed = url.trim();
    if (!trimmed) return '';

    const match = AMAZON_IMAGE_RE.exec(trimmed);
    if (!match) return trimmed;

    const [, base, ext, query = ''] = match;
    const clamped = Math.max(60, Math.min(1600, Math.round(maxDimension)));

    return `${base}._AC_SL${clamped}_QL80_.${ext}${query}`;
}
