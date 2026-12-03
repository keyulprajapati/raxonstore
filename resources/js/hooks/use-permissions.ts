import { usePage } from '@inertiajs/react';
import type { SharedData } from '@/types';

export function usePermissions() {
    const { auth } = usePage<SharedData>().props;
    const role = String(auth.user?.role ?? '');
    const canManage = auth.permissions?.canManage ?? (role === 'OWNER' || role === 'ADMIN');

    return {
        user: auth.user,
        role,
        canManage,
        isReadOnly: !canManage,
    };
}
