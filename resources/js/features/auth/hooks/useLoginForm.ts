import { useForm } from '@inertiajs/react';
import { toast } from 'sonner';
import { adminRoutes } from '@/lib/routes';
import type { LoginCredentials } from '../types';

export function useLoginForm() {
    const form = useForm<LoginCredentials>({
        email: '',
        password: '',
    });

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        form.post(adminRoutes.login(), {
            onSuccess: () => toast.success('Signed in to Radiant Admin'),
        });
    };

    return {
        form,
        submit,
    };
}
