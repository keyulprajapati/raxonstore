import type { ProductStatus } from '@/types';

export const PRODUCT_STATUS_OPTIONS: Array<{ value: ProductStatus; label: string }> = [
    { value: 'ACTIVE', label: 'Active' },
    { value: 'DRAFT', label: 'Draft' },
    { value: 'ARCHIVED', label: 'Archived' },
];

export const PRODUCT_STATUS_BADGE_CLASSES: Record<ProductStatus, string> = {
    ACTIVE: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    DRAFT: 'border-amber-200 bg-amber-50 text-amber-800',
    ARCHIVED: 'border-stone-200 bg-stone-100 text-stone-600',
};
