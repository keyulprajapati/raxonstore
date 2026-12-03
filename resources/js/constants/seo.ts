import type { SitemapChangeFreq } from '@/types';

export const SITEMAP_CHANGE_FREQS: SitemapChangeFreq[] = [
    'always',
    'hourly',
    'daily',
    'weekly',
    'monthly',
    'yearly',
    'never',
];

export const SITEMAP_CHANGE_FREQ_OPTIONS = SITEMAP_CHANGE_FREQS.map((freq) => ({
    value: freq,
    label: freq,
}));
