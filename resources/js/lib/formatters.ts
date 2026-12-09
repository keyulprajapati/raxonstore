export function formatBytes(bytes?: number): string {
    if (!bytes) {
        return '—';
    }
    if (bytes < 1024) {
        return `${bytes} B`;
    }
    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatShortDateTime(iso: string): string {
    if (!iso) {
        return '—';
    }
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) {
        return '—';
    }
    return parsed.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'short',
    });
}

export function formatDateTimeWithSeconds(iso: string | null | undefined): string {
    if (!iso) {
        return '—';
    }
    const parsed = new Date(iso);
    if (Number.isNaN(parsed.getTime())) {
        return '—';
    }
    return parsed.toLocaleString('en-IN', {
        dateStyle: 'medium',
        timeStyle: 'medium',
    });
}

export function getInitials(name: string | null | undefined, fallback = 'R'): string {
    return (name || fallback)
        .split(' ')
        .filter(Boolean)
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}
