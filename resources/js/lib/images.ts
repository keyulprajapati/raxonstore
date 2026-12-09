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

/**
 * Canonical image identifier (strips Amazon CDN resize suffixes so `_SL75_` and full-size match).
 */
export function getCanonicalImageKey(url: string): string {
    const trimmed = url.trim();
    const match = AMAZON_IMAGE_RE.exec(trimmed);
    if (!match) return trimmed;

    return match[1].toLowerCase();
}

/**
 * Estimate image resolution priority so full-size/larger variants always win over tiny thumbnails.
 */
export function getImageResolutionScore(url: string): number {
    const trimmed = url.trim();
    const match = AMAZON_IMAGE_RE.exec(trimmed);
    if (!match) return 1;

    // Raw Amazon URL without a `._..._` modifier is full original resolution
    if (!/\._[^/]+_\./.test(trimmed)) {
        return Number.MAX_SAFE_INTEGER;
    }

    const sizeMatch = /\._[^/]*?(?:SL|SX|SY|SR|UX|UY|SS)(\d+)/i.exec(trimmed);
    return sizeMatch ? Number(sizeMatch[1]) : 100;
}
